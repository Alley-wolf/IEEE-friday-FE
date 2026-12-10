-- FRIDAY -- the one row the laptop pushes to and the public website reads.
--
-- Run this ONCE: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.
--
--   live     {sensors:[...], now:{...}}    pushed by the laptop every ~5 s
--   history  {minutes:n, series:{...}}     pushed every ~30 s (bigger, slower)
--
-- updated_at is FRIDAY's heartbeat: the website calls the dashboard "live" when it
-- is fresh and "offline" when it is stale. The trigger moves updated_at only when
-- `live` actually changes, so the slower history push can never make a dead backend
-- look alive.

create table if not exists public.friday_live (
  id         integer primary key,
  live       jsonb       not null default '{}'::jsonb,
  history    jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.friday_live_touch()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') or (new.live is distinct from old.live) then
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists friday_live_touch on public.friday_live;
create trigger friday_live_touch
  before insert or update on public.friday_live
  for each row execute function public.friday_live_touch();

-- Row Level Security: the public website may READ this one table and nothing else,
-- and may never write to it. The laptop writes using the service_role key, which
-- bypasses RLS and never leaves the laptop.
alter table public.friday_live enable row level security;

drop policy if exists "friday_live is world readable" on public.friday_live;
create policy "friday_live is world readable"
  on public.friday_live
  for select
  to anon, authenticated
  using (true);

grant select on public.friday_live to anon, authenticated;
