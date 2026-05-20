import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";
import { createClient } from "@/lib/supabase/client";
import type { Activity, EstimateItemRow, EstimateRow, Organization } from "@/lib/types/database";

export type EstimateBundle = {
  estimate: EstimateRow;
  items: EstimateItemRow[];
  activities: Activity[];
  organization: Organization;
};

export async function loadEstimateBundle(
  estimateId: string,
  orgId: string,
): Promise<{ data: EstimateBundle | null; error: string | null }> {
  const supabase = createClient();

  const [estimateResult, activitiesResult, orgResult] = await Promise.all([
    supabase
      .from("estimates")
      .select("*")
      .eq("id", estimateId)
      .eq("org_id", orgId)
      .maybeSingle(),
    supabase.from("activities").select("*").eq("org_id", orgId).order("code"),
    supabase.from("organizations").select("*").eq("id", orgId).single(),
  ]);

  if (estimateResult.error) {
    return { data: null, error: formatLoadErrorMessage(estimateResult.error.message) };
  }

  if (!estimateResult.data) {
    return { data: null, error: "Orcamento nao encontrado." };
  }

  if (activitiesResult.error) {
    return { data: null, error: formatLoadErrorMessage(activitiesResult.error.message) };
  }

  if (orgResult.error || !orgResult.data) {
    return {
      data: null,
      error: orgResult.error
        ? formatLoadErrorMessage(orgResult.error.message)
        : "Organizacao nao encontrada.",
    };
  }

  const { data: items, error: itemsError } = await supabase
    .from("estimate_items")
    .select("*")
    .eq("estimate_id", estimateId)
    .order("sort_order", { ascending: true });

  if (itemsError) {
    return { data: null, error: formatLoadErrorMessage(itemsError.message) };
  }

  return {
    data: {
      estimate: estimateResult.data,
      items: items ?? [],
      activities: activitiesResult.data ?? [],
      organization: orgResult.data,
    },
    error: null,
  };
}
