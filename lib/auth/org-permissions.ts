/** Org role helpers — align with RLS `user_is_org_admin` (owner | admin). */

export function isOrgManager(
  role: string | null | undefined,
  isPlatformAdmin?: boolean,
): boolean {
  if (isPlatformAdmin) return true;
  return role === "owner" || role === "admin";
}
