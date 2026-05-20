import { calculateEstimate } from "@/lib/engines/estimate-calculator";
import { mapItemRowToEstimateItem } from "@/lib/estimates/mappers";
import type { Activity, EstimateItemRow, EstimateRow, ProposalRow } from "@/lib/types/database";
import type { ClientProposal, ProposalSection } from "@/lib/types/estimate";

export function buildClientProposal(
  estimate: EstimateRow,
  items: EstimateItemRow[],
  activities: Activity[],
  proposal: ProposalRow,
): ClientProposal {
  const sectionsMap = new Map<string, ProposalSection>();

  for (const row of items) {
    const activity = activities.find((a) => a.id === row.activity_id);
    const group = row.group_label?.trim() || "Trabalhos";
    const description = activity?.name ?? "Item";
    const entry = sectionsMap.get(group) ?? { title: group, items: [] };
    entry.items.push({
      description,
      quantity: Number(row.quantity),
      unit: row.unit,
    });
    sectionsMap.set(group, entry);
  }

  const exclusions = (proposal.exclusions ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    sections: Array.from(sectionsMap.values()),
    scopeIntro: proposal.scope_intro ?? "",
    exclusions,
    observations: proposal.observations ?? "",
    optionalItems: parseOptionalItems(proposal.optional_items),
    finalValue: Number(proposal.final_value ?? 0),
  };
}

export function parseOptionalItems(raw: unknown): { description: string; value: number }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is { description?: string; value?: number } => typeof item === "object" && item != null)
    .map((item) => ({
      description: String(item.description ?? ""),
      value: Number(item.value ?? 0),
    }))
    .filter((item) => item.description);
}

export function defaultFinalPrice(
  estimate: EstimateRow,
  items: EstimateItemRow[],
  overheadPct: number,
  marginPct: number,
): number {
  if (estimate.final_price_override != null) {
    return Number(estimate.final_price_override);
  }

  const estimateItems = items.map(mapItemRowToEstimateItem);
  return calculateEstimate(estimateItems, overheadPct, marginPct).finalPrice;
}
