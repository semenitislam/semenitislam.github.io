-- Statistik anonim Semenit Islam. Jalankan sekali di Supabase → SQL Editor.
-- Mencatat: perangkat unik per hari (ID acak di perangkat, tanpa nama/email), cara buka (browser / layar utama / Android),
-- dan halaman yang dibuka. Satu baris per perangkat per hari per item.
create table if not exists public.hits (
  day date not null default (now() at time zone 'Asia/Jakarta')::date,
  did text not null check (did ~ '^[a-z0-9]{8,40}$'),
  kind text not null check (kind in ('open','view')),
  v text not null check (char_length(v) <= 30),
  primary key (day, did, kind, v)
);
alter table public.hits enable row level security;
drop policy if exists "hits insert anon" on public.hits;
create policy "hits insert anon" on public.hits for insert to anon, authenticated
  with check (day = (now() at time zone 'Asia/Jakarta')::date);
grant insert on public.hits to anon, authenticated;

create or replace function public.admin_stats(p_days int default 30)
returns json language plpgsql security definer set search_path = public, auth as $$
declare r json; d0 date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then
    raise exception 'not admin';
  end if;
  select json_build_object(
    'today', (select count(distinct did) from hits where kind='open' and day=d0),
    'week',  (select count(distinct did) from hits where kind='open' and day>d0-7),
    'month', (select count(distinct did) from hits where kind='open' and day>d0-30),
    'total', (select count(distinct did) from hits where kind='open'),
    'installed', (select count(distinct did) from hits where kind='open' and v in ('pwa','android')),
    'android', (select count(distinct did) from hits where kind='open' and v='android'),
    'since', (select min(day) from hits),
    'daily', (select coalesce(json_agg(x order by x.day),'[]') from (
        select g::date as day,
          (select count(distinct did) from hits h where h.kind='open' and h.day=g::date) as n,
          (select count(distinct did) from hits h where h.kind='open' and h.day=g::date and h.v in ('pwa','android')) as app
        from generate_series(d0-(p_days-1), d0, interval '1 day') g) x),
    'views', (select coalesce(json_agg(x order by x.n desc),'[]') from (
        select v, count(*) as n from hits where kind='view' and day>d0-p_days group by v order by count(*) desc limit 12) x),
    'users_total', (select count(*) from auth.users),
    'users', (select coalesce(json_agg(x order by x.created_at desc),'[]') from (
        select coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name','') as name, u.email,
               u.raw_app_meta_data->>'provider' as via, u.created_at, u.last_sign_in_at
        from auth.users u order by u.created_at desc limit 200) x)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_stats(int) from public, anon;
grant execute on function public.admin_stats(int) to authenticated;
