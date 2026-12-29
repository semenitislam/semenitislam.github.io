-- Semenit Islam: simpanan game Tawaf 3D per akun.
-- Jalankan sekali di Supabase → SQL Editor → New query → Run. Aman dijalankan ulang.
create table if not exists public.game_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 65536),
  updated_at timestamptz not null default now()
);
alter table public.game_saves enable row level security;
drop policy if exists "game_saves own" on public.game_saves;
create policy "game_saves own" on public.game_saves
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.game_saves from anon;
grant select, insert, update, delete on public.game_saves to authenticated;
notify pgrst, 'reload schema';
