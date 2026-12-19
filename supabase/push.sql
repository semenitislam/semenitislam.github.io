-- =====================================================================
-- Semenit Islam · Notifikasi waktu sholat (Web Push)
-- Jalankan SEKALI di Supabase > SQL Editor, SETELAH setup.sql.
-- Lalu buat Edge Function "adzan-push" (kode di supabase/functions/adzan-push/index.ts)
-- dengan "Verify JWT" dimatikan. Tidak ada kunci yang perlu disalin manual:
-- kunci notifikasi dibuat otomatis oleh fungsi saat pertama kali berjalan.
-- =====================================================================

-- 1. Ekstensi
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 2. Tabel langganan & antrean notifikasi
create table if not exists public.push_subs (
  endpoint   text primary key,
  p256dh     text not null,
  auth       text not null,
  user_id    uuid references auth.users(id) on delete set null,
  ua         text,
  city       text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.push_queue (
  id       bigserial primary key,
  endpoint text not null references public.push_subs(endpoint) on delete cascade,
  at       timestamptz not null,
  title    text not null,
  body     text not null,
  tag      text,
  url      text,
  silent   boolean not null default false,
  sent_at  timestamptz
);
create index if not exists push_queue_due on public.push_queue (at) where sent_at is null;
create index if not exists push_queue_ep on public.push_queue (endpoint);

-- Tabel hanya diakses lewat fungsi di bawah, tidak langsung dari aplikasi.
alter table public.push_subs  enable row level security;
alter table public.push_queue enable row level security;
revoke all on public.push_subs, public.push_queue from anon, authenticated;

-- 3. Fungsi yang dipanggil aplikasi
-- Simpan langganan + ganti jadwal notifikasi 8 hari ke depan untuk perangkat ini.
create or replace function public.push_sync(sub jsonb, items jsonb, city text default null)
returns integer
language plpgsql security definer set search_path = public as $$
declare ep text := sub->>'endpoint'; n integer;
begin
  if ep is null or ep !~ '^https://' or length(ep) > 1000 then raise exception 'endpoint tidak valid'; end if;
  insert into push_subs(endpoint, p256dh, auth, user_id, ua, city, updated_at)
  values (ep, sub->'keys'->>'p256dh', sub->'keys'->>'auth', auth.uid(), left(sub->>'ua',200), left(city,60), now())
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth,
    user_id = coalesce(excluded.user_id, push_subs.user_id), ua = excluded.ua, city = excluded.city, updated_at = now();
  delete from push_queue where endpoint = ep and sent_at is null;
  insert into push_queue(endpoint, at, title, body, tag, url, silent)
  select ep, (x->>'at')::timestamptz, left(x->>'title',80), left(x->>'body',200), left(x->>'tag',40), left(x->>'url',200), coalesce((x->>'silent')::boolean,false)
  from jsonb_array_elements(coalesce(items,'[]'::jsonb)) as x
  where (x->>'at')::timestamptz between now() and now() + interval '8 days'
  limit 120;
  get diagnostics n = row_count;
  return n;
end $$;

-- Matikan notifikasi untuk perangkat ini.
create or replace function public.push_unsub(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from push_subs where endpoint = p_endpoint;
$$;

grant execute on function public.push_sync(jsonb, jsonb, text) to anon, authenticated;
grant execute on function public.push_unsub(text) to anon, authenticated;

-- 4. Rahasia internal (dibuat otomatis, tidak perlu disalin ke mana pun)
create extension if not exists pgcrypto;
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'push_cron_secret', 'Semenit Islam push')
where not exists (select 1 from vault.secrets where name = 'push_cron_secret');

create table if not exists public.push_keys (
  id int primary key default 1 check (id = 1),
  public_key  text not null,
  private_key text not null,
  created_at  timestamptz not null default now()
);
alter table public.push_keys enable row level security;
revoke all on public.push_keys from anon, authenticated;

create or replace function public.push_ok(p_secret text) returns boolean
language sql stable security definer set search_path = public as $$
  select p_secret is not null and p_secret = (select decrypted_secret from vault.decrypted_secrets where name = 'push_cron_secret');
$$;
revoke execute on function public.push_ok(text) from anon, authenticated, public;

-- Kunci publik untuk aplikasi (aman dibagikan).
create or replace function public.push_pubkey() returns text
language sql stable security definer set search_path = public as $$ select public_key from push_keys where id = 1 $$;
grant execute on function public.push_pubkey() to anon, authenticated;

-- Dipakai Edge Function: ambil / simpan pasangan kunci VAPID (hanya dengan rahasia internal).
create or replace function public.push_keys_get(p_secret text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not push_ok(p_secret) then raise exception 'tidak diizinkan'; end if;
  return (select jsonb_build_object('public', public_key, 'private', private_key) from push_keys where id = 1);
end $$;
create or replace function public.push_keys_set(p_secret text, p_public text, p_private text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not push_ok(p_secret) then raise exception 'tidak diizinkan'; end if;
  insert into push_keys(id, public_key, private_key) values (1, p_public, p_private) on conflict (id) do nothing;
end $$;
grant execute on function public.push_keys_get(text), public.push_keys_set(text, text, text) to anon, authenticated;

-- Hapus langganan yang sudah tidak aktif (dipanggil Edge Function).
create or replace function public.push_drop(p_secret text, p_endpoints text[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not push_ok(p_secret) then raise exception 'tidak diizinkan'; end if;
  delete from push_subs where endpoint = any(p_endpoints);
end $$;
grant execute on function public.push_drop(text, text[]) to anon, authenticated;

-- 5. Setiap menit: ambil notifikasi yang jatuh tempo, kirim ke Edge Function "adzan-push"
create or replace function public.push_tick()
returns void language plpgsql security definer set search_path = public as $$
declare rows jsonb;
begin
  with due as (
    select q.id from push_queue q
    where q.sent_at is null and q.at <= now() + interval '20 seconds' and q.at > now() - interval '15 minutes'
    order by q.at limit 500 for update skip locked
  ), upd as (
    update push_queue q set sent_at = now() from due where q.id = due.id
    returning q.endpoint, q.title, q.body, q.tag, q.url, q.silent
  )
  select jsonb_agg(jsonb_build_object('endpoint', u.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
           'title', u.title, 'body', u.body, 'tag', u.tag, 'url', u.url, 'silent', u.silent))
    into rows
  from upd u join push_subs s on s.endpoint = u.endpoint;

  delete from push_queue where at < now() - interval '2 days';

  if rows is not null or not exists (select 1 from push_keys) then
    perform net.http_post(
      url     := 'https://hjgzmczjjpmfpfxfmjfw.supabase.co/functions/v1/adzan-push',
      headers := jsonb_build_object('Content-Type', 'application/json'),
      body    := jsonb_build_object('secret', (select decrypted_secret from vault.decrypted_secrets where name = 'push_cron_secret'), 'items', coalesce(rows, '[]'::jsonb)),
      timeout_milliseconds := 20000
    );
  end if;
end $$;
revoke execute on function public.push_tick() from anon, authenticated, public;

select cron.unschedule('semenit-push') where exists (select 1 from cron.job where jobname = 'semenit-push');
select cron.schedule('semenit-push', '* * * * *', $$select public.push_tick()$$);
