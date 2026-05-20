-- Webhook delivery log (enqueue + status). Dispatch runs in POST /api/webhooks/dispatch.

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  webhook_id uuid references public.org_webhooks (id) on delete set null,
  estimate_id uuid references public.estimates (id) on delete set null,
  event_type text not null,
  payload jsonb not null,
  status text not null default 'pending'
    check (status in ('pending', 'delivered', 'failed')),
  attempts int not null default 0,
  last_attempted_at timestamptz,
  delivered_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists webhook_events_pending_idx
  on public.webhook_events (org_id, status, created_at)
  where status = 'pending';

create index if not exists webhook_events_estimate_idx
  on public.webhook_events (estimate_id, created_at desc);

alter table public.webhook_events enable row level security;

drop policy if exists "webhook_events_insert" on public.webhook_events;
create policy "webhook_events_insert" on public.webhook_events
  for insert
  with check (
    org_id = public.current_org_id()
    and (
      estimate_id is null
      or exists (
        select 1
        from public.estimates e
        where e.id = estimate_id
          and e.org_id = public.current_org_id()
      )
    )
  );

drop policy if exists "webhook_events_update" on public.webhook_events;
create policy "webhook_events_update" on public.webhook_events
  for update
  using (org_id = public.current_org_id())
  with check (org_id = public.current_org_id());

drop policy if exists "webhook_events_admin_select" on public.webhook_events;
create policy "webhook_events_admin_select" on public.webhook_events
  for select
  using (
    org_id = public.current_org_id()
    and public.user_is_org_admin(org_id)
  );

grant select, insert, update on public.webhook_events to authenticated;

-- Any org member may trigger dispatch on publish; secrets stay out of direct table SELECT.
create or replace function public.list_webhooks_for_dispatch(p_org_id uuid)
returns table (
  id uuid,
  target_url text,
  secret text,
  events text[]
)
language sql
stable
security definer
set search_path = public
as $$
  select w.id, w.target_url, w.secret, w.events
  from public.org_webhooks w
  where w.org_id = p_org_id
    and w.is_enabled = true
    and p_org_id = public.current_org_id()
    and (
      public.is_platform_admin()
      or exists (
        select 1
        from public.org_memberships m
        where m.user_id = auth.uid()
          and m.org_id = p_org_id
      )
    );
$$;

revoke all on function public.list_webhooks_for_dispatch(uuid) from public;
grant execute on function public.list_webhooks_for_dispatch(uuid) to authenticated;

notify pgrst, 'reload schema';
