-- Semenit Islam: jalankan sekali di Supabase → SQL Editor → New query → Run

-- 1. Data pengguna (favorit, penanda, progres, pengaturan) — hanya pemilik akun yang bisa baca/tulis
create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
drop policy if exists "user_state own" on public.user_state;
create policy "user_state own" on public.user_state
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2. Admin (pengelola donasi)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated using (auth.uid() = user_id);

-- 3. Daftar donatur — semua orang bisa membaca, hanya admin yang bisa menambah/menghapus
create table if not exists public.donors (
  id uuid primary key default gen_random_uuid(),
  n text not null default 'Hamba Allah' check (char_length(n) <= 60),
  nom bigint not null check (nom > 0),
  msg text default '' check (char_length(msg) <= 300),
  t bigint not null,
  img text default '',
  created_at timestamptz not null default now()
);
alter table public.donors enable row level security;
drop policy if exists "donors public read" on public.donors;
create policy "donors public read" on public.donors for select to anon, authenticated using (true);
drop policy if exists "donors admin write" on public.donors;
create policy "donors admin write" on public.donors for all to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- 4. Foto donatur (bucket publik, hanya admin yang bisa unggah/hapus)
insert into storage.buckets (id, name, public) values ('donors', 'donors', true)
  on conflict (id) do nothing;
drop policy if exists "donor photos admin write" on storage.objects;
create policy "donor photos admin write" on storage.objects for all to authenticated
  using (bucket_id = 'donors' and exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (bucket_id = 'donors' and exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- 4b. Izin akses tabel untuk web app (project Supabase baru tidak memberikannya otomatis)
grant usage on schema public to anon, authenticated;
grant select on public.donors to anon, authenticated;
grant insert, update, delete on public.donors to authenticated;
grant select, insert, update, delete on public.user_state to authenticated;
grant select on public.admins to authenticated;

-- 5. Jadikan akun Anda admin (jalankan SETELAH Anda daftar di web app).
--    Ganti emailnya dengan email akun Anda:
-- insert into public.admins (user_id)
--   select id from auth.users where email = 'email-anda@contoh.com';
