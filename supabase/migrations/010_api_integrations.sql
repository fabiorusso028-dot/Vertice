-- Vértice Phase 4 — API keys + webhooks

create extension if not exists "pgcrypto";

create table if not exists public.org_api_keys (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.org_webhooks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  target_url text not null,
  events text[] not null default array['estimate.published'],
  secret text,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists org_api_keys_org_id_idx on public.org_api_keys (org_id);
create index if not exists org_webhooks_org_id_idx on public.org_webhooks (org_id);

create or replace function public.user_is_org_admin(p_org_id uuid)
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
      where m.user_id = auth.uid()
        and m.org_id = p_org_id
        and m.role in ('owner', 'admin')
    );
$$;

create or replace function public.hash_api_key(p_key text)
returns text
language sql
immutable
as $$
  select encode(digest(p_key, 'sha256'), 'hex');
$$;

create or replace function public.verify_api_key(p_key text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_hash text;
begin
  if p_key is null or length(trim(p_key)) < 20 then
    return null;
  end if;

  v_hash := public.hash_api_key(trim(p_key));

  select k.org_id
  into v_org_id
  from public.org_api_keys k
  where k.key_hash = v_hash
    and k.revoked_at is null;

  if v_org_id is not null then
    update public.org_api_keys
    set last_used_at = now()
    where key_hash = v_hash;
  end if;

  return v_org_id;
end;
$$;

create or replace function public.create_org_api_key(p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_key text;
  v_hash text;
  v_id uuid;
  v_name text;
begin
  v_org_id := public.current_org_id();
  if v_org_id is null or not public.user_is_org_admin(v_org_id) then
    raise exception 'Sem permissao para criar chaves API';
  end if;

  v_name := nullif(trim(p_name), '');
  if v_name is null then
    raise exception 'Nome da chave obrigatorio';
  end if;

  v_key := 'vtc_' || encode(gen_random_bytes(24), 'hex');
  v_hash := public.hash_api_key(v_key);

  insert into public.org_api_keys (org_id, name, key_prefix, key_hash, created_by)
  values (v_org_id, v_name, left(v_key, 12), v_hash, auth.uid())
  returning id into v_id;

  return jsonb_build_object(
    'id', v_id,
    'name', v_name,
    'key', v_key,
    'key_prefix', left(v_key, 12)
  );
end;
$$;

create or replace function public.revoke_org_api_key(p_key_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
begin
  v_org_id := public.current_org_id();
  if v_org_id is null or not public.user_is_org_admin(v_org_id) then
    raise exception 'Sem permissao';
  end if;

  update public.org_api_keys
  set revoked_at = now()
  where id = p_key_id and org_id = v_org_id and revoked_at is null;
end;
$$;

create or replace function public.api_export_estimates(p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_result jsonb;
begin
  v_org_id := public.verify_api_key(p_key);
  if v_org_id is null then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', e.id,
        'code', e.code,
        'name', e.name,
        'client_name', e.client_name,
        'status', e.status,
        'version', e.version,
        'updated_at', e.updated_at
      )
      order by e.updated_at desc
    ),
    '[]'::jsonb
  )
  into v_result
  from public.estimates e
  where e.org_id = v_org_id;

  return jsonb_build_object('data', v_result);
end;
$$;

create or replace function public.api_export_estimate(p_key text, p_estimate_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_estimate jsonb;
  v_lines jsonb;
begin
  v_org_id := public.verify_api_key(p_key);
  if v_org_id is null then
    return null;
  end if;

  select to_jsonb(e.*)
  into v_estimate
  from public.estimates e
  where e.id = p_estimate_id and e.org_id = v_org_id;

  if v_estimate is null then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', ei.id,
        'description', coalesce(a.name, 'Item'),
        'quantity', ei.quantity,
        'unit', ei.unit,
        'line_total', ei.line_total,
        'group_label', ei.group_label
      )
      order by ei.sort_order
    ),
    '[]'::jsonb
  )
  into v_lines
  from public.estimate_items ei
  left join public.activities a on a.id = ei.activity_id
  where ei.estimate_id = p_estimate_id;

  return jsonb_build_object(
    'estimate', v_estimate - 'internal_notes',
    'lines', v_lines
  );
end;
$$;

revoke all on function public.verify_api_key(text) from public;
revoke all on function public.create_org_api_key(text) from public;
revoke all on function public.revoke_org_api_key(uuid) from public;
revoke all on function public.api_export_estimates(text) from public;
revoke all on function public.api_export_estimate(text, uuid) from public;

grant execute on function public.verify_api_key(text) to anon, authenticated;
grant execute on function public.create_org_api_key(text) to authenticated;
grant execute on function public.revoke_org_api_key(uuid) to authenticated;
grant execute on function public.api_export_estimates(text) to anon, authenticated;
grant execute on function public.api_export_estimate(text, uuid) to anon, authenticated;

alter table public.org_api_keys enable row level security;
alter table public.org_webhooks enable row level security;

drop policy if exists "org_api_keys_select" on public.org_api_keys;
create policy "org_api_keys_select" on public.org_api_keys
  for select
  using (org_id = public.current_org_id());

drop policy if exists "org_api_keys_admin" on public.org_api_keys;
create policy "org_api_keys_admin" on public.org_api_keys
  for all
  using (org_id = public.current_org_id() and public.user_is_org_admin(org_id))
  with check (org_id = public.current_org_id() and public.user_is_org_admin(org_id));

drop policy if exists "org_webhooks_org" on public.org_webhooks;
create policy "org_webhooks_org" on public.org_webhooks
  for all
  using (org_id = public.current_org_id() and public.user_is_org_admin(org_id))
  with check (org_id = public.current_org_id() and public.user_is_org_admin(org_id));

grant select on public.org_api_keys to authenticated;
grant select, insert, update, delete on public.org_webhooks to authenticated;

notify pgrst, 'reload schema';
