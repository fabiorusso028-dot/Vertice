import { createClient } from "@/lib/supabase/client";
import type { Organization, Profile } from "@/lib/types/database";

import type { OrgMembershipRow } from "./use-org-memberships";

export function isMigration008Needed(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    (lower.includes("org_memberships") && lower.includes("does not exist")) ||
    (lower.includes("active_org_id") && lower.includes("does not exist")) ||
    (lower.includes("is_platform_admin") && lower.includes("does not exist")) ||
    (lower.includes("switch_active_org") &&
      (lower.includes("does not exist") || lower.includes("could not find the function")))
  );
}

export function migration008Hint(): string {
  return "Execute supabase/migrations/008_multi_org.sql e depois 009_multi_org_fix.sql no SQL Editor do Supabase.";
}

export async function loadOrgMembershipsForUser(
  userId: string,
  profile: Profile | null,
): Promise<{ memberships: OrgMembershipRow[]; error: string | null }> {
  const supabase = createClient();

  const { data: membershipRows, error: membershipError } = await supabase
    .from("org_memberships")
    .select("id, org_id, role, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (membershipError) {
    if (isMigration008Needed(membershipError.message)) {
      return { memberships: [], error: migration008Hint() };
    }

    return await loadLegacyMembership(supabase, profile, membershipError.message);
  }

  if (!membershipRows?.length) {
    return await loadLegacyMembership(supabase, profile, null);
  }

  const orgIds = [...new Set(membershipRows.map((row) => row.org_id))];
  const { data: orgRows, error: orgError } = await supabase
    .from("organizations")
    .select("*")
    .in("id", orgIds);

  if (orgError) {
    return { memberships: [], error: orgError.message };
  }

  const orgById = new Map((orgRows ?? []).map((org) => [org.id, org]));

  return {
    memberships: membershipRows.map((row) => ({
      id: row.id,
      org_id: row.org_id,
      role: row.role,
      organizations: orgById.get(row.org_id) ?? null,
    })),
    error: null,
  };
}

async function loadLegacyMembership(
  supabase: ReturnType<typeof createClient>,
  profile: Profile | null,
  priorError: string | null,
): Promise<{ memberships: OrgMembershipRow[]; error: string | null }> {
  const orgId = profile?.active_org_id ?? profile?.org_id;
  if (!orgId) {
    return {
      memberships: [],
      error: priorError ?? "Sem organizacao no perfil.",
    };
  }

  const { data: org, error: orgError } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", orgId)
    .maybeSingle();

  if (orgError || !org) {
    return {
      memberships: [],
      error: priorError ?? orgError?.message ?? "Nao foi possivel carregar a organizacao.",
    };
  }

  return {
    memberships: [
      {
        id: `legacy-${orgId}`,
        org_id: orgId,
        role: profile?.role ?? "member",
        organizations: org as Organization,
      },
    ],
    error: priorError
      ? `${priorError} A usar empresa do perfil (modo compatibilidade).`
      : null,
  };
}
