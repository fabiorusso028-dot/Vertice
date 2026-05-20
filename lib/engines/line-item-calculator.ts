import type { EstimateItem } from "@/lib/types/estimate";

import { money, moneySum, roundMoney } from "@/lib/engines/money";

export type LineCostInput = {
  quantity: number;
  laborHours: number;
  laborRate: number;
  materialCost: number;
  equipmentCost: number;
  supplierCost: number;
  transportCost: number;
  subcontractorCost: number;
  manualOverride?: boolean;
  overrideValue?: number | null;
};

export function computeLineTotals(input: LineCostInput): {
  unitTotal: number;
  lineTotal: number;
} {
  const qty = money(input.quantity);

  if (input.manualOverride && input.overrideValue != null) {
    const lineTotal = money(input.overrideValue);
    const unitTotal = qty.gt(0) ? lineTotal.dividedBy(qty) : lineTotal;
    return {
      unitTotal: roundMoney(unitTotal),
      lineTotal: roundMoney(lineTotal),
    };
  }

  const direct = moneySum([
    money(input.laborHours).times(money(input.laborRate)),
    money(input.materialCost),
    money(input.equipmentCost),
    money(input.supplierCost),
    money(input.transportCost),
    money(input.subcontractorCost),
  ]);

  const lineTotal = direct;
  const unitTotal = qty.gt(0) ? lineTotal.dividedBy(qty) : lineTotal;

  return {
    unitTotal: roundMoney(unitTotal),
    lineTotal: roundMoney(lineTotal),
  };
}

export function sumLineTotals(items: Pick<EstimateItem, "lineTotal">[]): number {
  const total = moneySum(items.map((item) => money(item.lineTotal)));
  return roundMoney(total);
}
