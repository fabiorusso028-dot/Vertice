import { describe, expect, it } from "vitest";

import { calculateEstimate } from "@/lib/engines/estimate-calculator";
import { computeLineTotals } from "@/lib/engines/line-item-calculator";
import type { EstimateItem } from "@/lib/types/estimate";

const emptyItem: EstimateItem = {
  id: "1",
  estimateId: "e1",
  activityId: null,
  quantity: 1,
  unit: "un",
  laborHours: 0,
  laborRate: 0,
  materialCost: 0,
  equipmentCost: 0,
  supplierCost: 0,
  transportCost: 0,
  subcontractorCost: 0,
  unitTotal: 0,
  lineTotal: 0,
  manualOverride: false,
  overrideValue: null,
  sortOrder: 0,
  groupLabel: null,
};

describe("line-item-calculator", () => {
  it("avoids float drift on simple sum", () => {
    // Native JS: 0.1 + 0.2 === 0.30000000000000004
    const { lineTotal } = computeLineTotals({
      quantity: 1,
      laborHours: 0,
      laborRate: 0,
      materialCost: 0.1,
      equipmentCost: 0.2,
      supplierCost: 0,
      transportCost: 0,
      subcontractorCost: 0,
    });
    expect(lineTotal).toBe(0.3);
    expect(0.1 + 0.2).not.toBe(0.3);
  });
});

describe("estimate-calculator", () => {
  it("applies overhead then margin as markup on cost", () => {
    const items: EstimateItem[] = [
      {
        ...emptyItem,
        materialCost: 1000,
        lineTotal: 1000,
        unitTotal: 1000,
      },
    ];

    const result = calculateEstimate(items, 10, 15);
    expect(result.directCost).toBe(1000);
    expect(result.overheadCost).toBe(100);
    expect(result.margin).toBe(165);
    expect(result.finalPrice).toBe(1265);
  });
});
