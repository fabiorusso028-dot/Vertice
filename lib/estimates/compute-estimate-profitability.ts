import { calculateEstimate } from "@/lib/engines/estimate-calculator";
import {
  computeProfitability,
  getMarginThreshold,
  type MarginThreshold,
} from "@/lib/engines/profitability-engine";
import { mapItemRowToEstimateItem } from "@/lib/estimates/mappers";
import type { EstimateItemRow, EstimateRow } from "@/lib/types/database";
import type { CostBreakdown, ProfitabilityMetrics } from "@/lib/types/estimate";

export type EstimateProfitabilityResult = {
  breakdown: CostBreakdown;
  metrics: ProfitabilityMetrics;
  threshold: MarginThreshold;
  finalPrice: number;
  hasLines: boolean;
};

export function computeEstimateProfitability(
  estimate: Pick<EstimateRow, "overhead_pct" | "margin_pct" | "final_price_override">,
  items: EstimateItemRow[],
): EstimateProfitabilityResult {
  const estimateItems = items.map(mapItemRowToEstimateItem);
  const breakdown = calculateEstimate(
    estimateItems,
    Number(estimate.overhead_pct),
    Number(estimate.margin_pct),
  );

  const totalCost = breakdown.directCost + breakdown.overheadCost;
  const finalPrice =
    estimate.final_price_override != null
      ? Number(estimate.final_price_override)
      : breakdown.finalPrice;
  const margin = finalPrice - totalCost;

  const adjustedBreakdown: CostBreakdown = {
    ...breakdown,
    margin,
    finalPrice,
  };

  const metrics = computeProfitability(adjustedBreakdown);

  return {
    breakdown: adjustedBreakdown,
    metrics,
    threshold: getMarginThreshold(metrics.netMarginPct),
    finalPrice,
    hasLines: items.length > 0,
  };
}
