-- Allow org members to update their organization settings (Phase 1)
drop policy if exists "org_update" on public.organizations;
create policy "org_update" on public.organizations
  for update using (id = public.current_org_id())
  with check (id = public.current_org_id());
