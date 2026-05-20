import { getSessionContext } from "@/lib/auth/get-session";

/** Org ativa para server actions (multi-empresa). */
export async function requireOrgId(): Promise<string> {
  const session = await getSessionContext();
  const orgId = session?.activeOrgId ?? session?.profile?.org_id ?? null;
  if (!orgId) {
    throw new Error("Sessao invalida ou perfil sem organizacao.");
  }
  return orgId;
}
