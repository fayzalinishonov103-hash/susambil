-- SUSAMBIL database. Run this once in the Supabase SQL editor, then supabase/seed.sql for the sample catalogue.
-- Browsers talk to these tables directly, so every rule lives here and not in the site's code.

create type public.role as enum ('traveller', 'partner', 'admin');
create type public.kind as enum ('stay', 'transport', 'experience', 'guide');
create type public.unit as enum ('night', 'person', 'day', 'car');
create type public.listing_status as enum ('pending', 'published', 'hidden');
create type public.booking_status as enum ('pending', 'confirmed', 'declined', 'cancelled', 'completed');
create type public.partner_status as enum ('pending', 'approved', 'rejected');

-- ---------------------------------------------------------------- people

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text not null default '' check (char_length(full_name) <= 120),
  phone text not null default '' check (char_length(phone) <= 40),
  lang text not null default 'uz' check (lang in ('uz', 'ru', 'en')),
  role public.role not null default 'traveller',
  created_at timestamptz not null default now()
);

create function public.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, phone, lang)
  values (
    new.id, coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 40),
    case when new.raw_user_meta_data ->> 'lang' in ('uz', 'ru', 'en') then new.raw_user_meta_data ->> 'lang' else 'uz' end
  );
  return new;
end $$;
create trigger new_user after insert on auth.users for each row execute function public.new_user();

create function public.my_role() returns public.role language sql stable security definer set search_path = '' as
$$ select role from public.profiles where id = auth.uid() $$;

create table public.partners (
  id uuid primary key references public.profiles on delete cascade,
  company text not null check (char_length(company) between 2 and 120),
  kind public.kind not null,
  phone text not null check (char_length(phone) between 5 and 40),
  about text not null default '' check (char_length(about) <= 2000),
  status public.partner_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- catalogue

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid references public.profiles on delete set null,
  kind public.kind not null,
  sub text not null,
  city text not null,
  "to" text,
  name jsonb not null check (name ?& array['uz', 'ru', 'en']),
  about jsonb not null check (about ?& array['uz', 'ru', 'en']),
  price numeric(10, 2) check (price >= 0),
  unit public.unit not null,
  hours numeric(5, 1),
  languages text[] not null default '{}',
  photo text,
  -- Files in the "listings" storage bucket, the first one is the cover. photo above is only a name from the site's own set.
  photos text[] not null default '{}' check (cardinality(photos) <= 6 and array_to_string(photos, ',') ~ '^([0-9a-f-]{36}/[0-9a-f-]{36}\.jpg(,|$))*$'),
  amenities text[] not null default '{}' check (amenities <@ array['wifi', 'breakfast', 'ac', 'parking', 'kitchen', 'laundry', 'family', 'pickup', 'meal', 'ticket']),
  cancel text check (cancel in ('d1', 'd5', 'd14')), -- free cancellation until this many days before
  closed date[] not null default '{}' check (cardinality(closed) <= 400), -- days the partner cannot take guests
  rating numeric(3, 1),
  reviews integer not null default 0,
  featured boolean not null default false,
  status public.listing_status not null default 'pending',
  demo boolean not null default false,
  created_at timestamptz not null default now(),
  check (
    (kind = 'stay' and sub in ('hotel', 'hostel', 'guesthouse', 'family')) or
    (kind = 'transport' and sub in ('train', 'flight', 'bus', 'taxi', 'transfer', 'rental')) or
    (kind = 'experience' and sub in ('culture', 'eco', 'food', 'adventure', 'workshop')) or
    (kind = 'guide' and sub = 'guide')
  )
);
create index on public.listings (kind, city) where status = 'published';
create index on public.listings (partner_id);

-- Partners write their own listings, but publishing, promotion and ratings are not theirs to set.
create function public.guard_listing() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.my_role() = 'admin' or current_setting('susambil.internal', true) = 'on' then return new; end if;
  new.partner_id := auth.uid();
  new.status := 'pending';
  new.demo := false;
  new.featured := case when tg_op = 'UPDATE' then old.featured else false end;
  new.rating := case when tg_op = 'UPDATE' then old.rating end;
  new.reviews := case when tg_op = 'UPDATE' then old.reviews else 0 end;
  return new;
end $$;
create trigger guard_listing before insert or update on public.listings for each row execute function public.guard_listing();

create table public.settings (id integer primary key check (id = 1), value jsonb not null);
insert into public.settings values (1, '{"commission":{"stay":10,"transport":5,"experience":15,"guide":15},"package_discount":10,"contact":{"phone":"","telegram":"","address":"","hours":""}}');

-- ---------------------------------------------------------------- bookings

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  user_id uuid references public.profiles on delete cascade, -- empty when the request came without an account
  listing_id uuid not null references public.listings,
  partner_id uuid references public.profiles on delete set null,
  title jsonb not null,
  kind public.kind not null,
  start_date date,
  qty integer not null check (qty between 1 and 60),
  people integer not null check (people between 1 and 50),
  estimate numeric(12, 2),
  final_price numeric(12, 2) check (final_price >= 0),
  commission_rate numeric(5, 2) not null,
  status public.booking_status not null default 'pending',
  contact_name text not null,
  phone text not null,
  note text not null default '',
  lang text not null default 'uz' check (lang in ('uz', 'ru', 'en')),
  created_at timestamptz not null default now()
);
create index on public.bookings (code);
create index on public.bookings (user_id, created_at desc);
create index on public.bookings (partner_id, created_at desc);

-- Same rule as estimate() in src/lib/price.ts.
create function public.estimate(price numeric, unit public.unit, qty integer, people integer) returns numeric language sql immutable set search_path = '' as $$
  select round(price * case unit when 'night' then qty * ceil(people / 2.0) when 'day' then qty when 'person' then people else ceil(people / 3.0) end, 2)
$$;

-- Works without an account, so the limits below keep one visitor from flooding partners.
-- The site sends only what was chosen. Prices, partner and commission are read from the database.
create function public.request_bookings(items jsonb, contact_name text, phone text, note text default '', lang text default 'uz') returns text
language plpgsql security definer set search_path = '' as $$
declare
  new_code text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  rates jsonb := (select value -> 'commission' from public.settings where id = 1);
  made integer;
begin
  if char_length(trim(contact_name)) not between 2 and 120 or char_length(trim(phone)) not between 5 and 40 or char_length(note) > 2000 then raise exception 'check the contact details'; end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) not between 1 and 40 then raise exception 'nothing to book'; end if;
  if (select count(*) from public.bookings b where b.created_at > now() - interval '1 hour' and (b.user_id = auth.uid() or (auth.uid() is null and b.phone = trim(request_bookings.phone)))) > 100
    or (auth.uid() is null and (select count(*) from public.bookings b where b.user_id is null and b.created_at > now() - interval '1 hour') > 400)
  then raise exception 'too many requests'; end if;
  if exists (
    select from jsonb_array_elements(items) i join public.listings l on l.id = (i ->> 'listing_id')::uuid
    where l.closed && array(select ((i ->> 'start_date')::date + n) from generate_series(0, case when l.unit in ('night', 'day') then (i ->> 'qty')::integer - 1 else 0 end) n)
  ) then raise exception 'closed'; end if;
  insert into public.bookings (code, user_id, listing_id, partner_id, title, kind, start_date, qty, people, estimate, commission_rate, contact_name, phone, note, lang)
  select new_code, auth.uid(), l.id, l.partner_id, l.name, l.kind, (i ->> 'start_date')::date, (i ->> 'qty')::integer, (i ->> 'people')::integer,
    public.estimate(l.price, l.unit, (i ->> 'qty')::integer, (i ->> 'people')::integer),
    coalesce((rates ->> l.kind::text)::numeric, 0), trim(request_bookings.contact_name), trim(request_bookings.phone), request_bookings.note, request_bookings.lang
  from jsonb_array_elements(items) i join public.listings l on l.id = (i ->> 'listing_id')::uuid and l.status = 'published';
  get diagnostics made = row_count;
  if made = 0 then raise exception 'nothing to book'; end if;
  return new_code;
end $$;

create function public.set_booking(booking uuid, new_status public.booking_status, price numeric default null) returns void
language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  select * into b from public.bookings where id = booking for update;
  if public.my_role() = 'admin' or (b.partner_id = auth.uid() and public.my_role() = 'partner') then
    update public.bookings set status = new_status, final_price = coalesce(price, final_price) where id = booking;
  elsif b.user_id = auth.uid() and new_status = 'cancelled' and b.status in ('pending', 'confirmed') then
    update public.bookings set status = 'cancelled' where id = booking;
  else
    raise exception 'not allowed' using errcode = '42501';
  end if;
end $$;

-- A guest has no account, so the request number together with the phone number opens the request.
create function public.guest_bookings(request_code text, request_phone text) returns setof public.bookings
language sql stable security definer set search_path = '' as $$
  select * from public.bookings b
  where b.code = upper(trim(request_code)) and char_length(regexp_replace(request_phone, '\D', '', 'g')) >= 7
    and right(regexp_replace(b.phone, '\D', '', 'g'), 9) = right(regexp_replace(request_phone, '\D', '', 'g'), 9)
$$;
create function public.request_status(request_code text, request_phone text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'code', code, 'listing_id', listing_id, 'title', title, 'kind', kind, 'start_date', start_date, 'qty', qty, 'people', people,
    'estimate', estimate, 'final_price', final_price, 'status', status, 'created_at', created_at) order by start_date), '[]') from public.guest_bookings(request_code, request_phone)
$$;
create function public.cancel_request(request_code text, request_phone text, booking uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set status = 'cancelled' where id = booking and status in ('pending', 'confirmed') and id in (select g.id from public.guest_bookings(request_code, request_phone) g);
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

-- Marking a day as taken does not send the listing back for checking.
create function public.set_closed(listing uuid, days date[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform set_config('susambil.internal', 'on', true);
  update public.listings set closed = days where id = listing and (public.my_role() = 'admin' or (public.my_role() = 'partner' and partner_id = auth.uid()));
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
  perform set_config('susambil.internal', 'off', true);
end $$;

-- ---------------------------------------------------------------- traveller's own things

create table public.favorites (
  user_id uuid not null references public.profiles on delete cascade,
  item text not null check (char_length(item) <= 80),
  primary key (user_id, item)
);

create table public.itineraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  stops jsonb not null,
  people integer not null check (people between 1 and 50),
  level text not null check (level in ('budget', 'mid', 'high')),
  guide boolean not null default false,
  created_at timestamptz not null default now()
);

-- One review per completed booking, so nobody can rate a service they did not use.
create table public.reviews (
  id uuid primary key references public.bookings on delete cascade,
  listing_id uuid not null references public.listings on delete cascade,
  author text not null,
  rating integer not null check (rating between 1 and 5),
  text text not null default '' check (char_length(text) <= 1000),
  created_at timestamptz not null default now()
);
create index on public.reviews (listing_id);

create function public.add_review(booking uuid, stars integer, words text) returns void
language plpgsql security definer set search_path = '' as $$
declare place uuid;
begin
  select listing_id into place from public.bookings where id = booking and user_id = auth.uid() and status = 'completed';
  if place is null then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into public.reviews (id, listing_id, author, rating, text)
  values (booking, place, (select full_name from public.profiles where id = auth.uid()), stars, words)
  on conflict (id) do update set rating = excluded.rating, text = excluded.text;
  perform set_config('susambil.internal', 'on', true);
  update public.listings l set (rating, reviews) = (select round(avg(r.rating), 1), count(*) from public.reviews r where r.listing_id = place) where l.id = place;
  perform set_config('susambil.internal', 'off', true);
end $$;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  contact text not null check (char_length(contact) between 3 and 160),
  topic text not null default '' check (char_length(topic) <= 80),
  text text not null check (char_length(text) between 1 and 3000),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- partners

create function public.apply_partner(company_name text, service public.kind, contact_phone text, details text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  insert into public.partners (id, company, kind, phone, about) values (auth.uid(), company_name, service, contact_phone, details)
  on conflict (id) do update set company = excluded.company, kind = excluded.kind, phone = excluded.phone, about = excluded.about,
    status = case when public.partners.status = 'approved' then 'approved'::public.partner_status else 'pending' end;
end $$;

create function public.set_partner(partner uuid, new_status public.partner_status) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() is distinct from 'admin' then raise exception 'not allowed' using errcode = '42501'; end if;
  update public.partners set status = new_status where id = partner;
  update public.profiles set role = case when new_status = 'approved' then 'partner'::public.role else 'traveller' end where id = partner and role <> 'admin';
end $$;

-- ---------------------------------------------------------------- Telegram alerts for the administrator

create extension if not exists pg_net;

-- Nobody can read this table through the site, the bot token never leaves the database.
create table public.telegram (id integer primary key check (id = 1), token text not null, chat text not null, last_request bigint);

create function public.tell_admin(message text) returns void language plpgsql security definer set search_path = '' as $$
declare bot public.telegram;
begin
  select * into bot from public.telegram where id = 1;
  if bot.id is null then return; end if;
  update public.telegram set last_request = net.http_post(
    url := 'https://api.telegram.org/bot' || bot.token || '/sendMessage',
    body := jsonb_build_object('chat_id', bot.chat, 'text', left(message, 4000))
  ) where id = 1;
exception when others then raise warning 'telegram: %', sqlerrm; -- an alert must never cancel a booking
end $$;

create function public.set_telegram(bot_token text, chat_id text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() is distinct from 'admin' then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.telegram where id = 1;
  if bot_token = '' then return; end if;
  if bot_token !~ '^[0-9]+:[A-Za-z0-9_-]{20,}$' or chat_id !~ '^-?[0-9]+$' then raise exception 'check the token and the chat id'; end if;
  insert into public.telegram values (1, bot_token, chat_id);
  perform public.tell_admin('SUSAMBIL: Telegram xabarlari yoqildi.');
end $$;

-- Whether alerts are on, and what Telegram answered to the latest one.
create function public.telegram_status() returns jsonb language plpgsql security definer set search_path = '' as $$
declare request bigint; answer integer;
begin
  if public.my_role() is distinct from 'admin' then raise exception 'not allowed' using errcode = '42501'; end if;
  select last_request into request from public.telegram where id = 1;
  if not found then return '{"on": false, "code": null}'; end if;
  begin
    select status_code into answer from net._http_response where id = request;
  exception when others then answer := null;
  end;
  return jsonb_build_object('on', true, 'code', answer);
end $$;

create function public.on_booking() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.tell_admin((
    select 'Yangi bron so‘rovi ' || min(code) || E'\n' || min(contact_name) || ', ' || min(phone) || E'\n\n'
      || string_agg('• ' || (title ->> 'uz') || coalesce(', ' || to_char(start_date, 'DD.MM.YYYY'), '') || ', ' || people || ' kishi' || coalesce(', ~$' || estimate, ''), E'\n')
      || case when min(note) <> '' then E'\n\n' || min(note) else '' end
    from added));
  return null;
end $$;
create trigger on_booking after insert on public.bookings referencing new table as added for each statement execute function public.on_booking();

create function public.on_message() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- The contact form is open to everyone, so a flood stays in the admin page and does not reach the phone.
  if (select count(*) from public.messages where created_at > now() - interval '1 hour') <= 20 then
    perform public.tell_admin('Saytdan xabar' || E'\n' || new.name || ', ' || new.contact || E'\n\n' || new.text);
  end if;
  return null;
end $$;
create trigger on_message after insert on public.messages for each row execute function public.on_message();

create function public.on_partner() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'pending' and (tg_op = 'INSERT' or old.status <> 'pending') then
    perform public.tell_admin('Yangi hamkor arizasi' || E'\n' || new.company || ', ' || new.phone || E'\n\n' || new.about);
  end if;
  return null;
end $$;
create trigger on_partner after insert or update on public.partners for each row execute function public.on_partner();

create function public.on_listing() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'pending' and (tg_op = 'INSERT' or old.status <> 'pending') then
    perform public.tell_admin('Tekshirish kerak: ' || (new.name ->> 'uz') || E'\nAdmin panel, Takliflar bo‘limi.');
  end if;
  return null;
end $$;
create trigger on_listing after insert or update on public.listings for each row execute function public.on_listing();

-- ---------------------------------------------------------------- photographs

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('listings', 'listings', true, 1048576, '{image/jpeg}');
-- Adding is the only right given: a file that an administrator has already checked cannot be swapped for another one.
create policy "partners add photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'listings' and public.my_role() in ('partner', 'admin') and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------- who may do what


alter table public.profiles enable row level security;
alter table public.partners enable row level security;
alter table public.listings enable row level security;
alter table public.settings enable row level security;
alter table public.bookings enable row level security;
alter table public.favorites enable row level security;
alter table public.itineraries enable row level security;
alter table public.reviews enable row level security;
alter table public.messages enable row level security;
alter table public.telegram enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.listings, public.reviews, public.settings to anon, authenticated;
grant insert (name, contact, topic, text) on public.messages to anon, authenticated;
grant select on public.profiles, public.partners, public.bookings, public.messages to authenticated;
grant update (full_name, phone, lang) on public.profiles to authenticated;
grant insert, update on public.listings, public.settings to authenticated;
grant select, insert, update, delete on public.favorites, public.itineraries to authenticated;
grant update (done) on public.messages to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.my_role() to anon, authenticated;
grant execute on function public.request_bookings, public.request_status, public.cancel_request to anon, authenticated;
grant execute on function public.set_booking, public.set_closed, public.add_review, public.apply_partner, public.set_partner, public.set_telegram, public.telegram_status to authenticated;

create policy "own profile or admin" on public.profiles for select using (id = (select auth.uid()) or public.my_role() = 'admin');
create policy "edit own profile" on public.profiles for update using (id = (select auth.uid()));
create policy "own application or admin" on public.partners for select using (id = (select auth.uid()) or public.my_role() = 'admin');
create policy "published, own or admin" on public.listings for select using (status = 'published' or partner_id = (select auth.uid()) or public.my_role() = 'admin');
create policy "partners add" on public.listings for insert with check (public.my_role() in ('partner', 'admin') and (partner_id = (select auth.uid()) or public.my_role() = 'admin'));
create policy "partners edit own" on public.listings for update using (public.my_role() = 'admin' or (public.my_role() = 'partner' and partner_id = (select auth.uid())));
create policy "everyone reads settings" on public.settings for select using (true);
create policy "admin adds settings" on public.settings for insert with check (public.my_role() = 'admin');
create policy "admin edits settings" on public.settings for update using (public.my_role() = 'admin');
create policy "traveller, partner or admin" on public.bookings for select using ((select auth.uid()) in (user_id, partner_id) or public.my_role() = 'admin');
create policy "own favorites" on public.favorites for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own itineraries" on public.itineraries for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "everyone reads reviews" on public.reviews for select using (true);
create policy "anyone writes to us" on public.messages for insert with check (true);
create policy "admin reads messages" on public.messages for select using (public.my_role() = 'admin');
create policy "admin closes messages" on public.messages for update using (public.my_role() = 'admin');
