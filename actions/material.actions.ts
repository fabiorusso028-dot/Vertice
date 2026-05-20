"use server";

import { revalidatePath } from "next/cache";

import { requireOrgId } from "@/lib/auth/require-org-id";
import { createClient } from "@/lib/supabase/server";
import type { Material } from "@/lib/types/database";

export type ActionResult<T = void> = {
  data?: T;
  error?: string;
};

export type MaterialInput = {
  code: string;
  name: string;
  unit: string;
  unitPrice?: number;
  supplierId?: string | null;
  transportIncluded?: boolean;
};

export async function createMaterial(
  input: MaterialInput,
): Promise<ActionResult<Material>> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("materials")
      .insert({
        org_id: orgId,
        code: input.code,
        name: input.name,
        unit: input.unit,
        unit_price: input.unitPrice ?? 0,
        supplier_id: input.supplierId ?? null,
        transport_included: input.transportIncluded ?? false,
      })
      .select()
      .single();

    if (error) return { error: error.message };

    revalidatePath("/databases/materials");
    return { data };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao criar material." };
  }
}

export async function updateMaterial(
  id: string,
  input: MaterialInput,
): Promise<ActionResult<Material>> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("materials")
      .update({
        code: input.code,
        name: input.name,
        unit: input.unit,
        unit_price: input.unitPrice ?? 0,
        supplier_id: input.supplierId ?? null,
        transport_included: input.transportIncluded ?? false,
      })
      .eq("id", id)
      .eq("org_id", orgId)
      .select()
      .single();

    if (error) return { error: error.message };

    revalidatePath("/databases/materials");
    return { data };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao atualizar material." };
  }
}

export async function archiveMaterial(id: string): Promise<ActionResult> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { error } = await supabase
      .from("materials")
      .update({ is_archived: true })
      .eq("id", id)
      .eq("org_id", orgId);

    if (error) return { error: error.message };

    revalidatePath("/databases/materials");
    return {};
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao arquivar material." };
  }
}
