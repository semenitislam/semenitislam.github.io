-- Video kisah tambahan (reel Instagram @semenitislam) yang ditambahkan admin dari aplikasi.
-- Jalankan sekali di Supabase → SQL Editor.
create table if not exists public.videos (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{5,40}$'),  -- kode reel, mis. DhHPGlQqi34
  title text not null check (char_length(title) between 1 and 80),
  hook text check (char_length(hook) <= 200),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.videos enable row level security;

drop policy if exists "videos public read" on public.videos;
create policy "videos public read" on public.videos for select to anon, authenticated
  using (not hidden or exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "videos admin write" on public.videos;
create policy "videos admin write" on public.videos for all to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

grant select on public.videos to anon, authenticated;
grant insert, update, delete on public.videos to authenticated;
