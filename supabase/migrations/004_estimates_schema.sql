-- Vértice Phase 2 — estimates, line items, proposals (from Database Schema.md)

create table if not exists public.estimates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  code text not null,
  name text not null,
  client_name text,
  client_id uuid,
  status text not null default 'draft'
    check (status in ('draft', 'review', 'approved', 'archived')),
  version integer not null default 1,
  overhead_pct numeric(5, 2) not null default 10,
  margin_pct numeric(5, 2) not null default 15,
  final_price_override numeric(12, 4),
  internal_notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, code)
);

create table if not exists public.estimate_items (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid not null references public.estimates (id) on delete cascade,
  activity_id uuid references public.activities (id) on delete set null,
  quantity numeric(12, 4) not null default 1,
  unit text not null default 'un',
  labor_hours numeric(12, 4) not null default 0,
  labor_rate numeric(12, 4) not null default 0,
  material_cost numeric(12, 4) not null default 0,
  equipment_cost numeric(12, 4) not null default 0,
  supplier_cost numeric(12, 4) not null default 0,
  transport_cost numeric(12, 4) not null default 0,
  subcontractor_cost numeric(12, 4) not null default 0,
  unit_total numeric(12, 4) not null default 0,
  line_total numeric(12, 4) not null default 0,
  manual_override boolean not null default false,
  override_value numeric(12, 4),
  sort_order integer not null default 0,
  group_label text
);

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid not null unique references public.estimates (id) on delete cascade,
  org_id uuid not null references public.organizations (id) on delete cascade,
  title text not null,
  scope_intro text,
  observations text,
  exclusions text,
  optional_items jsonb not null default '[]'::jsonb,
  final_value numeric(12, 4),
  ai_generated_description text,
  ai_generated_exclusions text,
  pdf_url text,
  status text not null default 'draft',
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.set_estimates_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists estimates_updated_at on public.estimates;
create trigger estimates_updated_at
  before update on public.estimates
  for each row execute function public.set_estimates_updated_at();

alter table public.estimates enable row level security;
alter table public.estimate_items enable row level security;
alter table public.proposals enable row level security;

drop policy if exists "estimates_org" on public.estimates;
create policy "estimates_org" on public.estimates
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

drop policy if exists "estimate_items_org" on public.estimate_items;
create policy "estimate_items_org" on public.estimate_items
  for all using (
    exists (
      select 1 from public.estimates e
      where e.id = estimate_id and e.org_id = public.current_org_id()
    )
  )
  with check (
    exists (
      select 1 from public.estimates e
      where e.id = estimate_id and e.org_id = public.current_org_id()
    )
  );

drop policy if exists "proposals_org" on public.proposals;
create policy "proposals_org" on public.proposals
  for all using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

create index if not exists estimates_org_id_idx on public.estimates (org_id);
create index if not exists estimates_status_idx on public.estimates (org_id, status);
create index if not exists estimate_items_estimate_id_idx on public.estimate_items (estimate_id);
create index if not exists proposals_org_id_idx on public.proposals (org_id);
