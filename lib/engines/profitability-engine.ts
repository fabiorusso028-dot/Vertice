import type { CostBreakdown, ProfitabilityMetrics } from "@/lib/types/estimate";

import { money, roundMoney } from "@/lib/engines/money";

export type MarginThreshold = "green" | "amber" | "red";

export function computeProfitability(
  breakdown: CostBreakdown,
  quantity: number = 1,
): ProfitabilityMetrics {
  const directCost = money(breakdown.directCost);
  const overheadCost = money(breakdown.overheadCost);
  const margin = money(breakdown.margin);
  const finalPrice = money(breakdown.finalPrice);
  const totalCost = directCost.plus(overheadCost);

  const grossMarginPct = finalPrice.gt(0)
    ? margin.dividedBy(finalPrice).times(100)
    : money(0);
  const netMarginPct = finalPrice.gt(0)
    ? finalPrice.minus(totalCost).dividedBy(finalPrice).times(100)
    : money(0);
  const markupPct = totalCost.gt(0) ? margin.dividedBy(totalCost).times(100) : money(0);
  const costPerUnit = quantity > 0 ? finalPrice.dividedBy(quantity) : finalPrice;

  return {
    grossMarginPct: roundMoney(grossMarginPct),
    netMarginPct: roundMoney(netMarginPct),
    markupPct: roundMoney(markupPct),
    costPerUnit: roundMoney(costPerUnit),
  };
}

export function getMarginThreshold(netMarginPct: number): MarginThreshold {
  if (netMarginPct >= 20) return "green";
  if (netMarginPct >= 10) return "amber";
  return "red";
}
