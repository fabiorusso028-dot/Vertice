"use server";

import { revalidatePath } from "next/cache";

import { getSessionContext } from "@/lib/auth/get-session";
import { createClient } from "@/lib/supabase/server";
import type { Organization } from "@/lib/types/database";

export type ActionResult<T = void> = {
  data?: T;
  error?: string;
};

export type OrganizationSettingsInput = {
  name: string;
  defaultOverheadPct: number;
  defaultMarginPct: number;
  currency: string;
};

async function requireOrgId(): Promise<string> {
  const session = await getSessionContext();
  if (!session?.profile?.org_id) {
    throw new Error("Sessao invalida ou perfil sem organizacao.");
  }
  return session.profile.org_id;
}

export async function getOrganization(): Promise<ActionResult<Organization>> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .eq("id", orgId)
      .single();

    if (error) return { error: error.message };
    return { data };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao carregar organizacao." };
  }
}

export async function updateOrganization(
  input: OrganizationSettingsInput,
): Promise<ActionResult<Organization>> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("organizations")
      .update({
        name: input.name.trim(),
        default_overhead_pct: input.defaultOverheadPct,
        default_margin_pct: input.defaultMarginPct,
        currency: input.currency.trim().toUpperCase(),
      })
      .eq("id", orgId)
      .select();

    if (error) {
      const msg = error.message;
      if (msg.includes("Cannot coerce") || msg.includes("PGRST116")) {
        return {
          error:
            "Sem permissao para atualizar a organizacao. Execute supabase/migrations/003_org_update_policy.sql no Supabase.",
        };
      }
      return { error: msg };
    }

    if (!data?.length) {
      return {
        error:
          "Sem permissao para atualizar a organizacao. Execute supabase/migrations/003_org_update_policy.sql no Supabase.",
      };
    }

    revalidatePath("/settings");
    revalidatePath("/", "layout");
    return { data: data[0] };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao guardar definicoes." };
  }
}
