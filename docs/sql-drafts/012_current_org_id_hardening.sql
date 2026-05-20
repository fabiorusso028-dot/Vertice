-- SUPERSEDED by supabase/migrations/012_security_hardening.sql (applied via migrations).
-- DRAFT — kept for reference only.
-- Hardens current_org_id() so active_org_id must match org_memberships.

create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.active_org_id
  from public.profiles p
  where p.user_id = auth.uid()
    and p.active_org_id is not null
    and (
      public.is_platform_admin()
      or exists (
        select 1
        from public.org_memberships m
        where m.user_id = auth.uid()
          and m.org_id = p.active_org_id
      )
    )
  limit 1
$$;

notify pgrst, 'reload schema';
