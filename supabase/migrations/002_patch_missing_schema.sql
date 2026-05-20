-- Vértice — patch missing tables/policies/trigger (safe to re-run)
-- Use when 001 partially applied (e.g. "organizations already exists")

create extension if not exists "pgcrypto";

-- Tables (skip if already exist)
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  default_overhead_pct numeric(5,2) not null default 10,
  default_margin_pct numeric(5,2) not null default 15,
  currency text not null default 'EUR',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text,
  org_id uuid not null references public.organizations (id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  contact text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  code text not null,
  name text not null,
  unit text not null,
  category text,
  default_labor_hours numeric(12,4) not null default 0,
  default_labor_rate numeric(12,4) not null default 0,
  default_material_cost numeric(12,4) not null default 0,
  default_equipment_cost numeric(12,4) not null default 0,
  ai_description text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (org_id, code)
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  code text not null,
  name text not null,
  unit text not null,
  unit_price numeric(12,4) not null default 0,
  supplier_id uuid references public.suppliers (id) on delete set null,
  transport_included boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (org_id, code)
);

create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select org_id from public.profiles where user_id = auth.uid() limit 1;
$$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.suppliers enable row level security;
alter table public.activities enable row level security;
alter table public.materials enable row level security;

drop policy if exists "org_select" on public.organizations;
create policy "org_select" on public.organizations
  for select using (id = public.current_org_id());

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (user_id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (user_id = auth.uid());

drop policy if exists "suppliers_org" on public.suppliers;
create policy "suppliers_org" on public.suppliers
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

drop policy if exists "activities_org" on public.activities;
create policy "activities_org" on public.activities
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

drop policy if exists "materials_org" on public.materials;
create policy "materials_org" on public.materials
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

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

  insert into public.profiles (user_id, full_name, org_id, role)
  values (new.id, user_full_name, new_org_id, 'owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create index if not exists activities_org_id_idx on public.activities (org_id);
create index if not exists materials_org_id_idx on public.materials (org_id);
create index if not exists suppliers_org_id_idx on public.suppliers (org_id);

drop policy if exists "org_update" on public.organizations;
create policy "org_update" on public.organizations
  for update using (id = public.current_org_id())
  with check (id = public.current_org_id());
