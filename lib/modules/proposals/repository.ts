import { createClient } from "@/lib/supabase/server";
import { defaultFinalPrice } from "@/lib/proposals/build-client-proposal";
import type { EstimateRow, ProposalRow } from "@/lib/types/database";
import type { EstimateItemRow } from "@/lib/types/database";

export async function getProposalByEstimateId(
  estimateId: string,
): Promise<ProposalRow | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("estimate_id", estimateId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getOrCreateProposal(
  orgId: string,
  estimate: EstimateRow,
  items: EstimateItemRow[],
): Promise<ProposalRow> {
  const existing = await getProposalByEstimateId(estimate.id);
  if (existing) return existing;

  const supabase = await createClient();
  const finalValue = defaultFinalPrice(
    estimate,
    items,
    Number(estimate.overhead_pct),
    Number(estimate.margin_pct),
  );

  const { data, error } = await supabase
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

  if (error) throw error;
  if (!data) {
    throw new Error("Nao foi possivel criar a proposta.");
  }

  return data;
}
