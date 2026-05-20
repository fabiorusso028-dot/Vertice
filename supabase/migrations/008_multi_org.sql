-- Vértice Phase 4 — multi-empresa (memberships + empresa ativa)

create table if not exists public.org_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  org_id uuid not null references public.organizations (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (user_id, org_id)
);

alter table public.profiles
  add column if not exists active_org_id uuid references public.organizations (id) on delete set null,
  add column if not exists is_platform_admin boolean not null default false;

update public.profiles
set active_org_id = org_id
where active_org_id is null and org_id is not null;

insert into public.org_memberships (user_id, org_id, role)
select
  p.user_id,
  p.org_id,
  case
    when p.role in ('owner', 'admin', 'member') then p.role
    else 'owner'
  end
from public.profiles p
where p.org_id is not null
on conflict (user_id, org_id) do nothing;

create index if not exists org_memberships_user_id_idx on public.org_memberships (user_id);
create index if not exists org_memberships_org_id_idx on public.org_memberships (org_id);

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_platform_admin from public.profiles where user_id = auth.uid() limit 1),
    false
  );
$$;

create or replace function public.has_org_access(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_admin()
    or exists (
      select 1
      from public.org_memberships m
      where m.user_id = auth.uid() and m.org_id = p_org_id
    );
$$;

create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(p.active_org_id, p.org_id)
  from public.profiles p
  where p.user_id = auth.uid()
  limit 1;
$$;

create or replace function public.switch_active_org(p_org_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  if auth.uid() is null then
    raise exception 'Nao autenticado';
  end if;

  if not public.has_org_access(p_org_id) then
    raise exception 'Sem acesso a esta organizacao';
  end if;

  select m.role
  into v_role
  from public.org_memberships m
  where m.user_id = auth.uid() and m.org_id = p_org_id;

  if v_role is null and public.is_platform_admin() then
    v_role := 'admin';
  end if;

  update public.profiles
  set
    active_org_id = p_org_id,
    org_id = p_org_id,
    role = coalesce(v_role, role)
  where user_id = auth.uid();
end;
$$;

create or replace function public.create_organization(p_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_name text;
begin
  if auth.uid() is null then
    raise exception 'Nao autenticado';
  end if;

  v_name := nullif(trim(p_name), '');
  if v_name is null then
    raise exception 'Nome da organizacao obrigatorio';
  end if;

  insert into public.organizations (name)
  values (v_name)
  returning id into v_org_id;

  insert into public.org_memberships (user_id, org_id, role)
  values (auth.uid(), v_org_id, 'owner');

  update public.profiles
  set active_org_id = v_org_id, org_id = v_org_id, role = 'owner'
  where user_id = auth.uid();

  return v_org_id;
end;
$$;

revoke all on function public.switch_active_org(uuid) from public;
revoke all on function public.create_organization(text) from public;
grant execute on function public.switch_active_org(uuid) to authenticated;
grant execute on function public.create_organization(text) to authenticated;

grant select on public.org_memberships to authenticated;

alter table public.org_memberships enable row level security;

drop policy if exists "org_memberships_select" on public.org_memberships;
create policy "org_memberships_select" on public.org_memberships
  for select
  using (user_id = auth.uid() or public.is_platform_admin());

drop policy if exists "org_select" on public.organizations;
create policy "org_select" on public.organizations
  for select
  using (
    public.is_platform_admin()
    or id = public.current_org_id()
    or exists (
      select 1
      from public.org_memberships m
      where m.user_id = auth.uid() and m.org_id = organizations.id
    )
  );

drop policy if exists "org_update" on public.organizations;
create policy "org_update" on public.organizations
  for update
  using (
    id = public.current_org_id()
    and (
      public.is_platform_admin()
      or exists (
        select 1
        from public.org_memberships m
        where m.user_id = auth.uid()
          and m.org_id = organizations.id
          and m.role in ('owner', 'admin')
      )
    )
  )
  with check (id = public.current_org_id());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_org_id uuid;
  org_name text;
  user_full_name text;
begin
  org_name := coalesce(new.raw_user_meta_data->>'org_name', 'A minha empresa');
  user_full_name := coalesce(new.raw_user_meta_data->>'full_name', new.email);

  insert into public.organizations (name)
  values (org_name)
  returning id into new_org_id;

  insert into public.profiles (user_id, full_name, org_id, active_org_id, role)
  values (new.id, user_full_name, new_org_id, new_org_id, 'owner');

  insert into public.org_memberships (user_id, org_id, role)
  values (new.id, new_org_id, 'owner');

  return new;
end;
$$;
