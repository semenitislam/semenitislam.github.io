-- Statistik lokasi (kota & zona waktu) + bahasa. Jalankan sekali di Supabase → SQL Editor, setelah stats.sql.
-- Hanya nama kota yang dipilih/terdeteksi untuk jadwal sholat (tanpa koordinat), zona waktu perangkat, dan bahasa aplikasi.
alter table public.hits drop constraint if exists hits_kind_check;
alter table public.hits add constraint hits_kind_check check (kind in ('open','view','city','tz','lang'));

create or replace function public.admin_loc_stats(p_days int default 30)
returns json language plpgsql security definer set search_path = public, auth as $$
declare r json; d0 date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then
    raise exception 'not admin';
  end if;
  with app as (select distinct did from hits where kind='open' and v in ('pwa','android') and day>d0-p_days),
  loc as (select kind, v, did from hits where kind in ('city','tz','lang') and day>d0-p_days)
  select json_build_object(
    'cities', (select coalesce(json_agg(x order by x.n desc),'[]') from (
        select v, count(distinct did) n, count(distinct did) filter (where did in (select did from app)) app
        from loc where kind='city' group by v order by count(distinct did) desc limit 25) x),
    'tz', (select coalesce(json_agg(x order by x.n desc),'[]') from (
        select v, count(distinct did) n, count(distinct did) filter (where did in (select did from app)) app
        from loc where kind='tz' group by v order by count(distinct did) desc limit 25) x),
    'lang', (select coalesce(json_agg(x order by x.n desc),'[]') from (
        select v, count(distinct did) n, count(distinct did) filter (where did in (select did from app)) app
        from loc where kind='lang' group by v order by count(distinct did) desc) x),
    'since', (select min(day) from hits where kind in ('city','tz'))
  ) into r;
  return r;
end $$;
revoke all on function public.admin_loc_stats(int) from public, anon;
grant execute on function public.admin_loc_stats(int) to authenticated;
