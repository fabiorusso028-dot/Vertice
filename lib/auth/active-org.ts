import type { Profile } from "@/lib/types/database";

export function getActiveOrgId(profile: Pick<Profile, "active_org_id" | "org_id"> | null): string | null {
  if (!profile) return null;
  return profile.active_org_id ?? profile.org_id ?? null;
}

export const orgRoleLabels: Record<string, string> = {
  owner: "Proprietario",
  admin: "Administrador",
  member: "Membro",
};
