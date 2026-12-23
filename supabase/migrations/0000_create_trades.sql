-- Base trades table. Safe to run on a project that already has it.
create table if not exists public.trades (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  date        date not null,
  direction   text not null check (direction in ('LONG', 'SHORT')),
  entry       numeric(10,2) not null,
  sl          numeric(10,2) not null,
  tp          numeric(10,2) not null,
  lot_size    numeric(6,2) not null,
  pnl         numeric(10,2) not null,
  rr          numeric(4,2) not null,
  notes       text
);

alter table public.trades enable row level security;

-- An older version of this table had a policy open to everyone. Close it here,
-- so access is private even if a later migration fails.
drop policy if exists "Allow all for anon" on public.trades;

-- Signed-in users only. Row access is limited by the policies in 0001.
grant select, insert, update, delete on public.trades to authenticated;
