-- DRAFT — webhook reliability. Requires server-side enqueue on publish (not browser fetch).

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  webhook_id uuid references public.org_webhooks (id) on delete set null,
  estimate_id uuid references public.estimates (id) on delete set null,
  event_type text not null,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'delivered', 'failed')),
  attempts int not null default 0,
  last_attempted_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists webhook_events_pending_idx
  on public.webhook_events (status, created_at)
  where status = 'pending';

alter table public.webhook_events enable row level security;

create policy "webhook_events_admin_select" on public.webhook_events
  for select
  using (org_id = public.current_org_id() and public.can_manage_org_data(org_id));

-- Delivery: Supabase Edge Function or cron worker with service role (not in this draft).

notify pgrst, 'reload schema';
