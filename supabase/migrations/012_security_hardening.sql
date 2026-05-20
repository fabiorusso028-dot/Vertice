-- Security hardening (low blast radius): org context + API key visibility.
-- Does NOT change estimate RLS by role (see docs/sql-drafts/012_role_aware_rls.sql).

create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  with profile as (
    select coalesce(p.active_org_id, p.org_id) as candidate_org_id
    from public.profiles p
    where p.user_id = auth.uid()
    limit 1
  )
  select profile.candidate_org_id
  from profile
  where profile.candidate_org_id is not null
    and (
      public.is_platform_admin()
      or exists (
        select 1
        from public.org_memberships m
        where m.user_id = auth.uid()
          and m.org_id = profile.candidate_org_id
      )
    )
  limit 1
$$;

-- API keys: SELECT limited to org admins (INSERT/UPDATE/DELETE already admin-only via org_api_keys_admin).
drop policy if exists "org_api_keys_select" on public.org_api_keys;
create policy "org_api_keys_select" on public.org_api_keys
  for select
  using (
    org_id = public.current_org_id()
    and public.user_is_org_admin(org_id)
  );

notify pgrst, 'reload schema';
