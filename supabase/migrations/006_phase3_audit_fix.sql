-- Patch: audit trigger must not block estimate updates; clearer RLS on audit_log

-- Allow org members to insert audit rows (trigger runs as definer; app may log later)
drop policy if exists "audit_log_insert" on public.audit_log;
create policy "audit_log_insert" on public.audit_log
  for insert
  with check (org_id = public.current_org_id());

create or replace function public.audit_estimate_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
begin
  if tg_op = 'DELETE' then
    v_org_id := old.org_id;
  else
    v_org_id := new.org_id;
  end if;

  begin
    if tg_op = 'INSERT' then
      insert into public.audit_log (org_id, table_name, record_id, action, new_data, user_id)
      values (v_org_id, 'estimates', new.id, 'insert', to_jsonb(new), auth.uid());
    elsif tg_op = 'UPDATE' then
      insert into public.audit_log (org_id, table_name, record_id, action, old_data, new_data, user_id)
      values (v_org_id, 'estimates', new.id, 'update', to_jsonb(old), to_jsonb(new), auth.uid());
    elsif tg_op = 'DELETE' then
      insert into public.audit_log (org_id, table_name, record_id, action, old_data, user_id)
      values (v_org_id, 'estimates', old.id, 'delete', to_jsonb(old), auth.uid());
    end if;
  exception
    when others then
      raise warning 'audit_estimate_changes: %', sqlerrm;
  end;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
