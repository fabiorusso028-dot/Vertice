import { generateProposalField } from "@/lib/ai/generate-proposal-content";
import type { Activity, EstimateItemRow, EstimateRow } from "@/lib/types/database";

/** @deprecated Use generateProposalField via API */
export async function generateExclusions(
  estimate: EstimateRow,
  items: EstimateItemRow[],
  activities: Activity[],
  organizationName: string,
): Promise<string[]> {
  const { text } = await generateProposalField(
    "exclusions",
    estimate,
    items,
    activities,
    organizationName,
  );
  return text.split("\n").map((line) => line.trim()).filter(Boolean);
}
