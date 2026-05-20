import { defaultFinalPrice } from "@/lib/proposals/build-client-proposal";
import { formatLoadErrorMessage } from "@/lib/supabase/format-load-error";
import { createClient } from "@/lib/supabase/client";
import type { EstimateItemRow, EstimateRow, ProposalRow } from "@/lib/types/database";

export async function loadOrCreateProposalClient(
  orgId: string,
  estimate: EstimateRow,
  items: EstimateItemRow[],
): Promise<{ data: ProposalRow | null; error: string | null }> {
  const supabase = createClient();

  const { data: existing, error: loadError } = await supabase
    .from("proposals")
    .select("*")
    .eq("estimate_id", estimate.id)
    .maybeSingle();

  if (loadError) {
    return { data: null, error: formatLoadErrorMessage(loadError.message) };
  }

  if (existing) {
    return { data: existing, error: null };
  }

  const finalValue = defaultFinalPrice(
    estimate,
    items,
    Number(estimate.overhead_pct),
    Number(estimate.margin_pct),
  );

  const { data, error: insertError } = await supabase
    .from("proposals")
    .insert({
      org_id: orgId,
      estimate_id: estimate.id,
      title: estimate.name,
      final_value: finalValue,
      scope_intro: "",
      observations: "",
      exclusions: "",
    })
    .select()
    .maybeSingle();

  if (insertError) {
    return { data: null, error: formatLoadErrorMessage(insertError.message) };
  }

  if (!data) {
    return { data: null, error: "Nao foi possivel criar a proposta." };
  }

  return { data, error: null };
}
