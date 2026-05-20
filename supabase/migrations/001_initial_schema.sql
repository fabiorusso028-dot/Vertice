-- Vértice Phase 1 — core schema + RLS
-- Run in Supabase SQL Editor or via: supabase db push

-- Extensions
create extension if not exists "pgcrypto";

-- Organizations
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  default_overhead_pct numeric(5,2) not null default 10,
  default_margin_pct numeric(5,2) not null default 15,
  currency text not null default 'EUR',
  created_at timestamptz not null default now()
);

-- Profiles (linked to auth.users)
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  full_name text,
  org_id uuid not null references public.organizations (id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

-- Suppliers
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  contact text,
  notes text,
  created_at timestamptz not null default now()
);

-- Activities
create table public.activities (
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

-- Materials
create table public.materials (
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

-- Helper: current user's org_id
create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select org_id from public.profiles where user_id = auth.uid() limit 1;
$$;

-- RLS
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.suppliers enable row level security;
alter table public.activities enable row level security;
alter table public.materials enable row level security;

-- Organizations: members can read their org
create policy "org_select" on public.organizations
  for select using (id = public.current_org_id());

-- Profiles: users read own profile; same org members visible for future features
create policy "profiles_select_own" on public.profiles
  for select using (user_id = auth.uid());

create policy "profiles_update_own" on public.profiles
  for update using (user_id = auth.uid());

-- Suppliers
create policy "suppliers_org" on public.suppliers
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

-- Activities
create policy "activities_org" on public.activities
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

-- Materials
create policy "materials_org" on public.materials
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

-- Signup: create org + profile from auth metadata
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

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Indexes
create index activities_org_id_idx on public.activities (org_id);
create index materials_org_id_idx on public.materials (org_id);
create index suppliers_org_id_idx on public.suppliers (org_id);
