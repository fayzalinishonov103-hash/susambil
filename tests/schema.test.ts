// Runs supabase/schema.sql in an in-memory PostgreSQL and checks what each kind of visitor can do.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { estimate } from '../src/lib/price.ts';
import type { Unit } from '../src/lib/data/types.ts';

const file = (name: string) => readFileSync(new URL(`../supabase/${name}`, import.meta.url), 'utf8');
const db = new PGlite();
await db.exec(`
  create role anon; create role authenticated; create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  create schema storage; create schema net;
  create table storage.buckets (id text, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (bucket_id text, name text); alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[:cardinality(string_to_array(name, '/')) - 1] $$;
  grant usage on schema storage to authenticated; grant insert on storage.objects to authenticated; grant execute on function storage.foldername to authenticated;
  create table net.sent (id bigserial, url text, body jsonb); create table net._http_response (id bigint, status_code integer);
  create function net.http_post(url text, body jsonb) returns bigint language sql as $$ insert into net.sent (url, body) values (url, body) returning id $$;
  -- Supabase grants new functions and tables to visitors by default, the schema has to take that back.
  alter default privileges in schema public grant execute on functions to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
`);
await db.exec(file('schema.sql').replace('create extension if not exists pg_net;', ''));
await db.exec(file('seed.sql'));

const ID = { ann: '00000000-0000-0000-0000-00000000000a', bob: '00000000-0000-0000-0000-00000000000b', eve: '00000000-0000-0000-0000-00000000000e', boss: '00000000-0000-0000-0000-0000000000ff' };
for (const [name, id] of Object.entries(ID)) await db.query('insert into auth.users values ($1, $2, $3)', [id, `${name}@x.uz`, { full_name: name, role: 'admin' }]);
await db.query(`update profiles set role = 'admin' where id = $1`, [ID.boss]);

const as = async <T,>(who: keyof typeof ID | null, sql: string, params: unknown[] = []) => {
  await db.exec(`reset role; select set_config('request.uid', '${who ? ID[who] : ''}', false); set role ${who ? 'authenticated' : 'anon'}`);
  try { return (await db.query<T>(sql, params)).rows; } finally { await db.exec('reset role'); }
};
const denied = (p: Promise<unknown>) => assert.rejects(p);
const L3 = { uz: 'a', ru: 'a', en: 'a' };
const book = (who: keyof typeof ID | null, listing: string, qty = 2, people = 3) =>
  as<{ code: string }>(who, `select request_bookings($1::jsonb, 'Ann', '+998901234567', '') as code`, [JSON.stringify([{ listing_id: listing, qty, people, start_date: '2027-04-01', price: 1 }])]);

test('signing up cannot grant a role', async () => {
  assert.equal((await as<{ role: string }>('ann', 'select role from profiles'))[0].role, 'traveller');
  await denied(as('ann', `update profiles set role = 'admin' where id = $1`, [ID.ann]));
  assert.equal((await as('ann', 'select * from profiles')).length, 1);
  assert.equal((await as('boss', 'select * from profiles')).length, 4);
});

test('a partner is approved by an admin and only then can add listings', async () => {
  const add = (who: 'bob' | 'eve') => as<{ id: string; status: string; featured: boolean; rating: null }>(who, `insert into listings (kind, sub, city, name, about, price, unit, partner_id, status, featured, rating) values ('stay', 'hotel', 'khiva', $1, $1, 50, 'night', $2, 'published', true, 5) returning *`, [L3, ID[who]]);
  await as('bob', `select apply_partner('Bob LLC', 'stay', '+998900000000', '')`);
  await denied(add('bob'));
  await denied(as('bob', `select set_partner($1, 'approved')`, [ID.bob]));
  await as('boss', `select set_partner($1, 'approved')`, [ID.bob]);
  const [row] = await add('bob');
  assert.deepEqual([row.status, row.featured, row.rating], ['pending', false, null]);
  await denied(add('eve'));
  assert.equal((await as(null, 'select * from listings where id = $1', [row.id])).length, 0);
  assert.equal((await as('eve', `update listings set price = 1 where id = $1 returning id`, [row.id])).length, 0);
  await as('boss', `update listings set status = 'published' where id = $1`, [row.id]);
  assert.equal((await as(null, 'select * from listings where id = $1', [row.id])).length, 1);
});

test('bookings take the price from the database and follow the allowed steps', async () => {
  const [{ id }] = await as<{ id: string }>(null, `select id from listings where city = 'khiva' and price = 50`);
  const [{ code: guest }] = await book(null, id);
  const status = async (code: string, phone: string) => (await as<{ s: { id: string; status: string; phone?: string }[] }>(null, 'select request_status($1, $2) s', [code, phone]))[0].s;
  const [own] = await status(guest.toLowerCase(), '90 123-45-67');
  assert.equal(own.status, 'pending');
  assert.ok(!('phone' in own));
  assert.equal((await status(guest, '901234568')).length, 0);
  assert.equal((await status(guest, '7')).length, 0);
  await denied(as(null, 'select * from guest_bookings($1, $2)', [guest, '901234567']));
  await denied(as(null, 'select cancel_request($1, $2, $3)', [guest, '901234568', own.id]));
  await as(null, 'select cancel_request($1, $2, $3)', [guest, '901234567', own.id]);
  await db.query('delete from bookings where code = $1', [guest]);
  await as('bob', `select set_closed($1, '{2027-04-02}')`, [id]);
  await denied(as('eve', `select set_closed($1, '{}')`, [id]));
  await denied(book('ann', id)); // two nights from 1 April
  await book('ann', id, 1);
  assert.equal((await as<{ status: string }>(null, 'select status from listings where id = $1', [id]))[0].status, 'published');
  await as('bob', `select set_closed($1, '{}')`, [id]);
  await db.exec('delete from bookings');
  await denied(as('ann', `insert into bookings (code) values ('x')`));
  const [{ code }] = await book('ann', id);
  const [b] = await as<{ id: string; estimate: string; status: string; commission_rate: string }>('ann', 'select * from bookings where code = $1', [code]);
  assert.deepEqual([Number(b.estimate), b.status, Number(b.commission_rate)], [200, 'pending', 10]);
  assert.equal((await as('eve', 'select * from bookings')).length, 0);
  assert.equal((await as('bob', 'select * from bookings')).length, 1);
  await denied(as('ann', `select set_booking($1, 'confirmed')`, [b.id]));
  await denied(as('eve', `select set_booking($1, 'cancelled')`, [b.id]));
  await denied(as('ann', `select add_review($1, 5, '')`, [b.id]));
  await as('bob', `select set_booking($1, 'confirmed', 190)`, [b.id]);
  await as('bob', `select set_booking($1, 'completed')`, [b.id]);
  await denied(as('ann', `select set_booking($1, 'cancelled')`, [b.id]));
  await as('ann', `select add_review($1, 4, 'Yaxshi')`, [b.id]);
  await denied(as('bob', `select add_review($1, 5, '')`, [b.id]));
  const [l] = await as<{ rating: string; reviews: number; status: string }>(null, 'select * from listings where id = $1', [id]);
  assert.deepEqual([Number(l.rating), l.reviews, l.status], [4, 1, 'published']);
});

test('photographs come only from the storage, into the own folder of a partner', async () => {
  const file = `${ID.bob}/11111111-1111-4111-8111-111111111111.jpg`;
  const put = (who: 'ann' | 'bob', name: string, bucket = 'listings') => as(who, 'insert into storage.objects values ($1, $2)', [bucket, name]);
  await put('bob', file);
  await denied(put('bob', file, 'other'));
  await denied(put('bob', `${ID.ann}/x.jpg`));
  await denied(put('ann', `${ID.ann}/x.jpg`));
  const save = (photos: string[]) => as<{ status: string }>('bob', 'update listings set photos = $1 where partner_id = $2 returning status', [photos, ID.bob]);
  assert.equal((await save([file, file]))[0].status, 'pending');
  await denied(save(['https://example.com/x.jpg']));
  await denied(save([`${file},https://example.com/x.jpg`]));
  await denied(save(Array(7).fill(file)));
});

test('the administrator hears about new things on Telegram, and only they can set it up', async () => {
  const token = '123456:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  const sent = async () => (await db.query<{ url: string; body: { chat_id: string; text: string } }>('select * from net.sent order by id')).rows;
  await denied(as('ann', `select set_telegram($1, '42')`, [token]));
  await denied(as('ann', 'select telegram_status()'));
  await denied(as('ann', `select tell_admin('x')`));
  await denied(as('boss', 'select * from telegram'));
  await denied(as('boss', `select set_telegram('wrong', '42')`));
  assert.equal((await sent()).length, 0);
  await as('boss', `select set_telegram($1, '42')`, [token]);
  assert.match((await sent())[0].url, /bot123456:A+\/sendMessage$/);
  await db.exec('insert into net._http_response values (1, 200)');
  assert.deepEqual((await as<{ s: unknown }>('boss', 'select telegram_status() s'))[0].s, { on: true, code: 200 });

  const two = (await as<{ id: string }>(null, 'select id from listings limit 2')).map((l) => ({ listing_id: l.id, qty: 1, people: 2, start_date: '2027-04-01' }));
  await as('ann', `select request_bookings($1::jsonb, 'Ann', '+998901234567', 'Kech kelamiz')`, [JSON.stringify(two)]);
  const booking = (await sent()).slice(1);
  assert.equal(booking.length, 1, 'one alert per request, not per service');
  assert.match(booking[0].body.text, /Ann, \+998901234567[^]*•[^]*01\.04\.2027[^]*•[^]*Kech kelamiz/);

  for (let i = 0; i < 25; i++) await as(null, `insert into messages (name, contact, topic, text) values ('Guest', '@guest', '', 'Salom')`);
  assert.ok((await sent()).length <= 22, 'a flood of messages is capped');
  await as('eve', `select apply_partner('Eve LLC', 'guide', '+998900000001', '')`);
  assert.match((await sent()).at(-1)!.body.text, /Eve LLC/);

  await db.exec('alter function net.http_post rename to gone');
  await as('ann', `select request_bookings($1::jsonb, 'Ann', '+998901234567', '')`, [JSON.stringify(two)]); // still booked
  await db.exec('alter function net.gone rename to http_post');
  await as('boss', `select set_telegram('', '')`);
  assert.deepEqual((await as<{ s: unknown }>('boss', 'select telegram_status() s'))[0].s, { on: false, code: null });
});

test('private things stay private', async () => {
  await as('ann', `insert into favorites values ($1, 'city:khiva')`, [ID.ann]);
  assert.equal((await as('eve', 'select * from favorites')).length, 0);
  await denied(as('eve', `insert into favorites values ($1, 'x')`, [ID.ann]));
  await denied(as(null, 'select * from bookings'));
  await as(null, `insert into messages (name, contact, topic, text) values ('Guest', '@guest', '', 'Salom')`);
  await denied(as(null, 'select * from messages'));
  assert.equal((await as('ann', 'select * from messages')).length, 0);
  assert.ok((await as('boss', 'select * from messages')).length > 0);
  assert.equal((await as('ann', `update settings set value = '{}' returning id`)).length, 0);
});

test('the site and the database estimate the same sum', async () => {
  for (const unit of ['night', 'day', 'person', 'car'] as Unit[]) for (const people of [1, 2, 3, 4, 7]) {
    const { rows } = await db.query<{ e: string }>(`select estimate(25.92, $1, 3, $2) as e`, [unit, people]);
    assert.equal(Number(rows[0].e), estimate(25.92, unit, 3, people));
  }
});
