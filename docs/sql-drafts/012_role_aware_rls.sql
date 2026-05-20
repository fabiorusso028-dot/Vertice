-- DRAFT — behavior change: members lose publish/approve/delete on estimates.
-- Run only after product sign-off. Test on staging first.

create or replace function public.current_member_role(p_org_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select m.role
  from public.org_memberships m
  where m.user_id = auth.uid()
    and m.org_id = p_org_id
  limit 1
$$;

create or replace function public.can_manage_org_data(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_admin()
    or public.current_member_role(p_org_id) in ('owner', 'admin')
$$;

-- Estimates: split policies (example — adjust to match your workflow)
drop policy if exists "estimates_org" on public.estimates;

create policy "estimates_select_org" on public.estimates
  for select
  using (org_id = public.current_org_id());

create policy "estimates_insert_org" on public.estimates
  for insert
  with check (org_id = public.current_org_id());

create policy "estimates_update_admin" on public.estimates
  for update
  using (org_id = public.current_org_id() and public.can_manage_org_data(org_id))
  with check (org_id = public.current_org_id());

create policy "estimates_update_member_draft" on public.estimates
  for update
  using (
    org_id = public.current_org_id()
    and status = 'draft'
    and public.current_member_role(org_id) = 'member'
  )
  with check (org_id = public.current_org_id() and status = 'draft');

create policy "estimates_delete_admin" on public.estimates
  for delete
  using (org_id = public.current_org_id() and public.can_manage_org_data(org_id));

-- Repeat similar pattern for proposals (publish fields), activities, materials as needed.

notify pgrst, 'reload schema';
