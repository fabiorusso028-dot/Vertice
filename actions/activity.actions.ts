"use server";

import { revalidatePath } from "next/cache";

import { requireOrgId } from "@/lib/auth/require-org-id";
import { createClient } from "@/lib/supabase/server";
import type { Activity } from "@/lib/types/database";

export type ActionResult<T = void> = {
  data?: T;
  error?: string;
};

export type ActivityInput = {
  code: string;
  name: string;
  unit: string;
  category?: string | null;
  defaultLaborHours?: number;
  defaultLaborRate?: number;
  defaultMaterialCost?: number;
  defaultEquipmentCost?: number;
};

export async function createActivity(
  input: ActivityInput,
): Promise<ActionResult<Activity>> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("activities")
      .insert({
        org_id: orgId,
        code: input.code,
        name: input.name,
        unit: input.unit,
        category: input.category ?? null,
        default_labor_hours: input.defaultLaborHours ?? 0,
        default_labor_rate: input.defaultLaborRate ?? 0,
        default_material_cost: input.defaultMaterialCost ?? 0,
        default_equipment_cost: input.defaultEquipmentCost ?? 0,
      })
      .select()
      .single();

    if (error) return { error: error.message };

    revalidatePath("/databases/activities");
    return { data };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao criar atividade." };
  }
}

export async function updateActivity(
  id: string,
  input: ActivityInput,
): Promise<ActionResult<Activity>> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("activities")
      .update({
        code: input.code,
        name: input.name,
        unit: input.unit,
        category: input.category ?? null,
        default_labor_hours: input.defaultLaborHours ?? 0,
        default_labor_rate: input.defaultLaborRate ?? 0,
        default_material_cost: input.defaultMaterialCost ?? 0,
        default_equipment_cost: input.defaultEquipmentCost ?? 0,
      })
      .eq("id", id)
      .eq("org_id", orgId)
      .select()
      .single();

    if (error) return { error: error.message };

    revalidatePath("/databases/activities");
    return { data };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao atualizar atividade." };
  }
}

export async function archiveActivity(id: string): Promise<ActionResult> {
  try {
    const orgId = await requireOrgId();
    const supabase = await createClient();

    const { error } = await supabase
      .from("activities")
      .update({ is_archived: true })
      .eq("id", id)
      .eq("org_id", orgId);

    if (error) return { error: error.message };

    revalidatePath("/databases/activities");
    return {};
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro ao arquivar atividade." };
  }
}
