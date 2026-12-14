-- Allow exactly one public signup to become the initial workspace Boss.
-- After that account exists, team members must be invited by a Boss.

create or replace function public.can_bootstrap_boss()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles where role = 'boss'
  )
$$;

revoke all on function public.can_bootstrap_boss() from public;
grant execute on function public.can_bootstrap_boss() to anon, authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
begin
  if new.invited_at is null
    and coalesce(new.raw_app_meta_data ->> 'role', '') not in ('boss', 'secretary') then
    -- Serialize simultaneous first signups so only one account can become Boss.
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('rscj_scheduler_initial_boss_signup', 0)
    );
    if exists (select 1 from public.profiles where role = 'boss') then
      return new;
    end if;
    v_role := 'boss';
  else
    v_role := case
      when new.raw_app_meta_data ->> 'role' = 'boss' then 'boss'
      else 'secretary'
    end;
  end if;

  insert into public.profiles(id, email, display_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    v_role
  )
  on conflict (id) do update set email = excluded.email;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
