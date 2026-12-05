-- LexCitr: accounts for other people. Run once in Supabase: SQL Editor > New query > paste > Run.
-- New accounts start empty, except for a copy of your citation styles and source types.
-- Safe to run more than once. It never changes or shares your citations, projects, PDFs or highlights.

-- 1. Remember whose styles and source types new accounts receive: the account with the most records, which is yours.
create table if not exists public.lexcitr_starter_owner (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.lexcitr_starter_owner enable row level security;  -- no policies: not readable through the website
insert into public.lexcitr_starter_owner (user_id)
  select user_id from public.records group by user_id order by count(*) desc limit 1
  on conflict do nothing;

-- 2. Let signed-in accounts read only those styles and source types, nothing else of yours.
create or replace function public.lexcitr_starter()
returns table (kind text, data jsonb)
language sql stable security definer set search_path = public
as $$
  select r.kind, r.data from public.records r
  where r.user_id in (select o.user_id from public.lexcitr_starter_owner o)
    and r.kind in ('style', 'type');
$$;
revoke all on function public.lexcitr_starter() from public, anon;
grant execute on function public.lexcitr_starter() to authenticated;

-- 3. Check: this should show your own email address.
select u.email as starter_types_come_from from auth.users u join public.lexcitr_starter_owner o on o.user_id = u.id;
