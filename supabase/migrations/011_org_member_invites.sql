-- Vértice — convites de membros por email (utilizador ja registado)

create or replace function public.invite_org_member(
  p_org_id uuid,
  p_email text,
  p_role text default 'member'
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid;
  v_role text;
begin
  if auth.uid() is null then
    raise exception 'Nao autenticado';
  end if;

  if not public.has_org_access(p_org_id) then
    raise exception 'Sem acesso a esta organizacao';
  end if;

  if not exists (
    select 1
    from public.org_memberships m
    where m.user_id = auth.uid()
      and m.org_id = p_org_id
      and m.role in ('owner', 'admin')
  ) and not public.is_platform_admin() then
    raise exception 'Apenas owner ou admin podem convidar membros';
  end if;

  v_role := lower(trim(coalesce(p_role, 'member')));
  if v_role not in ('owner', 'admin', 'member') then
    raise exception 'Funcao invalida';
  end if;

  select u.id
  into v_user_id
  from auth.users u
  where lower(u.email) = lower(trim(p_email))
  limit 1;

  if v_user_id is null then
    raise exception 'Utilizador nao encontrado. O convidado deve criar conta no Vertice primeiro.';
  end if;

  insert into public.org_memberships (user_id, org_id, role)
  values (v_user_id, p_org_id, v_role)
  on conflict (user_id, org_id) do update set role = excluded.role;
end;
$$;

create or replace function public.list_org_members(p_org_id uuid)
returns json
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_result json;
begin
  if auth.uid() is null then
    raise exception 'Nao autenticado';
  end if;

  if not public.has_org_access(p_org_id) then
    raise exception 'Sem acesso a esta organizacao';
  end if;

  select coalesce(
    json_agg(
      json_build_object(
        'user_id', m.user_id,
        'role', m.role,
        'created_at', m.created_at,
        'full_name', p.full_name,
        'email', u.email
      )
      order by m.created_at
    ),
    '[]'::json
  )
  into v_result
  from public.org_memberships m
  join public.profiles p on p.user_id = m.user_id
  join auth.users u on u.id = m.user_id
  where m.org_id = p_org_id;

  return v_result;
end;
$$;

revoke all on function public.invite_org_member(uuid, text, text) from public;
revoke all on function public.list_org_members(uuid) from public;
grant execute on function public.invite_org_member(uuid, text, text) to authenticated;
grant execute on function public.list_org_members(uuid) to authenticated;
