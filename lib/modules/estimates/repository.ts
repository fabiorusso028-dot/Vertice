import { createClient } from "@/lib/supabase/server";
import type { EstimateItemRow, EstimateRow } from "@/lib/types/database";
import type { EstimateWithItems } from "@/lib/estimates/mappers";

export async function listEstimates(orgId: string): Promise<EstimateRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("estimates")
    .select("*")
    .eq("org_id", orgId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getEstimateWithItems(
  orgId: string,
  estimateId: string,
): Promise<EstimateWithItems | null> {
  const supabase = await createClient();

  const { data: estimate, error: estimateError } = await supabase
    .from("estimates")
    .select("*")
    .eq("id", estimateId)
    .eq("org_id", orgId)
    .maybeSingle();

  if (estimateError) throw estimateError;
  if (!estimate) return null;

  const { data: items, error: itemsError } = await supabase
    .from("estimate_items")
    .select("*")
    .eq("estimate_id", estimateId)
    .order("sort_order", { ascending: true });

  if (itemsError) throw itemsError;

  return { ...estimate, items: items ?? [] };
}

export async function countEstimates(orgId: string): Promise<number> {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("estimates")
    .select("*", { count: "exact", head: true })
    .eq("org_id", orgId);

  if (error) throw error;
  return count ?? 0;
}

export type { EstimateItemRow, EstimateRow };
