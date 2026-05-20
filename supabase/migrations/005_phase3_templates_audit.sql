-- Vértice Phase 3 — templates, audit log

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  source_estimate_id uuid references public.estimates (id) on delete set null,
  items jsonb not null default '[]'::jsonb,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  table_name text not null,
  record_id uuid not null,
  action text not null check (action in ('insert', 'update', 'delete')),
  old_data jsonb,
  new_data jsonb,
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.templates enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "templates_org" on public.templates;
create policy "templates_org" on public.templates
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

drop policy if exists "audit_log_org" on public.audit_log;
create policy "audit_log_org" on public.audit_log
  for select using (org_id = public.current_org_id());

create index if not exists templates_org_id_idx on public.templates (org_id);
create index if not exists templates_archived_idx on public.templates (org_id, is_archived);
create index if not exists audit_log_org_created_idx on public.audit_log (org_id, created_at desc);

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

  if tg_op = 'INSERT' then
    insert into public.audit_log (org_id, table_name, record_id, action, new_data, user_id)
    values (v_org_id, 'estimates', new.id, 'insert', to_jsonb(new), auth.uid());
    return new;
  elsif tg_op = 'UPDATE' then
    insert into public.audit_log (org_id, table_name, record_id, action, old_data, new_data, user_id)
    values (v_org_id, 'estimates', new.id, 'update', to_jsonb(old), to_jsonb(new), auth.uid());
    return new;
  elsif tg_op = 'DELETE' then
    insert into public.audit_log (org_id, table_name, record_id, action, old_data, user_id)
    values (v_org_id, 'estimates', old.id, 'delete', to_jsonb(old), auth.uid());
    return old;
  end if;

  return null;
end;
$$;

drop trigger if exists estimates_audit on public.estimates;
create trigger estimates_audit
  after insert or update or delete on public.estimates
  for each row execute function public.audit_estimate_changes();
