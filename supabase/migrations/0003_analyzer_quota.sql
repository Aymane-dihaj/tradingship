-- Daily limits for the AI analyzer. Run this before deploying the code that uses it.
-- Counts start again at 00:00 UTC.

-- No foreign key on purpose: deleting an account must not lower the shared count.
create table if not exists public.analyzer_usage (
  day      date not null,
  user_id  uuid not null,
  used     integer not null check (used > 0),
  primary key (day, user_id)
);

-- Nobody reads or writes this table directly. Only the function below does.
alter table public.analyzer_usage enable row level security;
revoke all on public.analyzer_usage from public, anon, authenticated;

-- take = true uses one analysis. take = false only reports what is left.
create or replace function public.analyzer_quota(take boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  user_limit  constant integer := 5;   -- per user, per day
  total_limit constant integer := 40;  -- all users together, per day
  uid    uuid := auth.uid();
  today  date := (now() at time zone 'utc')::date;
  mine   integer;
  total  integer;
  reason text;
begin
  if uid is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;

  -- One at a time, so parallel requests cannot pass the limit together.
  if take then
    perform pg_advisory_xact_lock(hashtext('analyzer_quota'));
  end if;

  select coalesce(sum(u.used), 0), coalesce(sum(u.used) filter (where u.user_id = uid), 0)
    into total, mine
    from public.analyzer_usage u
    where u.day = today;

  reason := case
    when mine >= user_limit then 'user'
    when total >= total_limit then 'everyone'
  end;

  if take and reason is null then
    insert into public.analyzer_usage as u (day, user_id, used) values (today, uid, 1)
      on conflict (day, user_id) do update set used = u.used + 1;
    mine := mine + 1;
    total := total + 1;
  end if;

  return jsonb_build_object(
    'allowed', reason is null,
    'reason', reason,
    'left', greatest(0, least(user_limit - mine, total_limit - total)),
    'limit', user_limit
  );
end;
$$;

revoke all on function public.analyzer_quota(boolean) from public, anon;
grant execute on function public.analyzer_quota(boolean) to authenticated;
