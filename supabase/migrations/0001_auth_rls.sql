-- Add user_id column to trades, backfill, enforce, and enable RLS.
-- Run this in the Supabase SQL editor (or via `supabase db push`).

-- 1. Add the column (nullable first so we can backfill).
alter table public.trades
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- 2. Existing rows have no owner. Whoever you assign a row to can read and edit it.
--    Only if every ownerless row is yours, claim them all:
--      update public.trades set user_id = '<your-auth-user-uuid>' where user_id is null;
--    If they belong to several people, assign each row you can verify:
--      update public.trades set user_id = '<owner-uuid>' where id = '<trade-id>' and user_id is null;
--    If you do not know the owner, stop here and leave the rows as they are.
--    This deletes ownerless rows for good: delete from public.trades where user_id is null;

-- 3. Enforce non-null + index.
alter table public.trades alter column user_id set not null;
create index if not exists trades_user_id_idx on public.trades (user_id);

-- 4. Enable Row Level Security.
alter table public.trades enable row level security;

-- 5. Policies: a user can only see / insert / update / delete their own rows.
drop policy if exists "trades_select_own" on public.trades;
create policy "trades_select_own"
  on public.trades for select
  using (auth.uid() = user_id);

drop policy if exists "trades_insert_own" on public.trades;
create policy "trades_insert_own"
  on public.trades for insert
  with check (auth.uid() = user_id);

drop policy if exists "trades_update_own" on public.trades;
create policy "trades_update_own"
  on public.trades for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "trades_delete_own" on public.trades;
create policy "trades_delete_own"
  on public.trades for delete
  using (auth.uid() = user_id);
