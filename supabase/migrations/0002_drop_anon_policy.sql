-- The first version of the table had a policy open to everyone.
-- Policies are combined with OR, so it bypassed the per-user policies.
drop policy if exists "Allow all for anon" on public.trades;
