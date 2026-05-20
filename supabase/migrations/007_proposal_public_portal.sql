-- Vértice Phase 4 — portal cliente (link publico read-only)

alter table public.proposals
  add column if not exists share_token uuid not null default gen_random_uuid(),
  add column if not exists public_enabled boolean not null default false,
  add column if not exists public_expires_at timestamptz;

create unique index if not exists proposals_share_token_uidx on public.proposals (share_token);

create or replace function public.get_public_proposal(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_proposal public.proposals%rowtype;
  v_estimate public.estimates%rowtype;
  v_org public.organizations%rowtype;
  v_line_items jsonb;
begin
  select *
  into v_proposal
  from public.proposals
  where share_token = p_token
    and public_enabled = true
    and (public_expires_at is null or public_expires_at > now());

  if not found then
    return null;
  end if;

  select * into v_estimate from public.estimates where id = v_proposal.estimate_id;
  select * into v_org from public.organizations where id = v_proposal.org_id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'groupLabel', coalesce(ei.group_label, 'Trabalhos'),
        'description', coalesce(a.name, 'Item'),
        'quantity', ei.quantity,
        'unit', ei.unit
      )
      order by ei.sort_order
    ),
    '[]'::jsonb
  )
  into v_line_items
  from public.estimate_items ei
  left join public.activities a on a.id = ei.activity_id
  where ei.estimate_id = v_proposal.estimate_id;

  return jsonb_build_object(
    'organizationName', v_org.name,
    'organizationCurrency', coalesce(v_org.currency, 'EUR'),
    'estimateCode', v_estimate.code,
    'clientName', v_estimate.client_name,
    'title', v_proposal.title,
    'scopeIntro', coalesce(v_proposal.scope_intro, ''),
    'exclusions', coalesce(v_proposal.exclusions, ''),
    'observations', coalesce(v_proposal.observations, ''),
    'finalValue', coalesce(v_proposal.final_value, 0),
    'optionalItems', coalesce(v_proposal.optional_items, '[]'::jsonb),
    'lineItems', v_line_items
  );
end;
$$;

revoke all on function public.get_public_proposal(uuid) from public;
grant execute on function public.get_public_proposal(uuid) to anon, authenticated;
