import type { CostBreakdown, EstimateItem } from "@/lib/types/estimate";

import { money, moneySum, roundMoney } from "@/lib/engines/money";

/**
 * Pure calculation engine — no I/O.
 *
 * Margin convention (MVP): **markup on cost after overhead**, not margin-on-revenue.
 *   finalPrice = directCost × (1 + overheadPct/100) × (1 + marginPct/100)
 * Confirm with business if margin-on-revenue is required (different formula).
 */
export function calculateEstimate(
  items: EstimateItem[],
  overheadPct: number,
  marginPct: number,
): CostBreakdown {
  const laborCost = moneySum(
    items.map((i) => money(i.laborHours).times(money(i.laborRate))),
  );
  const materialCost = moneySum(items.map((i) => money(i.materialCost)));
  const equipmentCost = moneySum(items.map((i) => money(i.equipmentCost)));
  const supplierCost = moneySum(items.map((i) => money(i.supplierCost)));
  const transportCost = moneySum(items.map((i) => money(i.transportCost)));
  const subcontractorCost = moneySum(items.map((i) => money(i.subcontractorCost)));

  const directCost = moneySum([
    laborCost,
    materialCost,
    equipmentCost,
    supplierCost,
    transportCost,
    subcontractorCost,
  ]);

  const overheadCost = directCost.times(money(overheadPct).dividedBy(100));
  const costWithOverhead = directCost.plus(overheadCost);
  const margin = costWithOverhead.times(money(marginPct).dividedBy(100));
  const finalPrice = costWithOverhead.plus(margin);

  return {
    directCost: roundMoney(directCost),
    laborCost: roundMoney(laborCost),
    materialCost: roundMoney(materialCost),
    equipmentCost: roundMoney(equipmentCost),
    supplierCost: roundMoney(supplierCost),
    transportCost: roundMoney(transportCost),
    subcontractorCost: roundMoney(subcontractorCost),
    overheadCost: roundMoney(overheadCost),
    margin: roundMoney(margin),
    finalPrice: roundMoney(finalPrice),
  };
}
