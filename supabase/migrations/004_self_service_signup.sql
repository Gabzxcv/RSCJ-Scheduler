-- Let every account register directly. The first public signup becomes Boss;
-- later public signups receive the Secretary role. Clients cannot choose roles.

drop function if exists public.can_bootstrap_boss();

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
    -- Serialize simultaneous signups so one account becomes Boss and the rest
    -- receive the regular Secretary role.
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('rscj_scheduler_initial_boss_signup', 0)
    );
    if exists (select 1 from public.profiles where role = 'boss') then
      v_role := 'secretary';
    else
      v_role := 'boss';
    end if;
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
