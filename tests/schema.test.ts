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
  grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
`);
await db.exec(file('schema.sql'));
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
  await denied(book(null, id));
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

test('private things stay private', async () => {
  await as('ann', `insert into favorites values ($1, 'city:khiva')`, [ID.ann]);
  assert.equal((await as('eve', 'select * from favorites')).length, 0);
  await denied(as('eve', `insert into favorites values ($1, 'x')`, [ID.ann]));
  await denied(as(null, 'select * from bookings'));
  await as(null, `insert into messages (name, contact, topic, text) values ('Guest', '@guest', '', 'Salom')`);
  await denied(as(null, 'select * from messages'));
  assert.equal((await as('ann', 'select * from messages')).length, 0);
  assert.equal((await as('boss', 'select * from messages')).length, 1);
  assert.equal((await as('ann', `update settings set value = '{}' returning id`)).length, 0);
});

test('the site and the database estimate the same sum', async () => {
  for (const unit of ['night', 'day', 'person', 'car'] as Unit[]) for (const people of [1, 2, 3, 4, 7]) {
    const { rows } = await db.query<{ e: string }>(`select estimate(25.92, $1, 3, $2) as e`, [unit, people]);
    assert.equal(Number(rows[0].e), estimate(25.92, unit, 3, people));
  }
});
