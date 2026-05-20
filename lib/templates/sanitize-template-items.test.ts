import { describe, expect, it } from "vitest";

import { sanitizeTemplateItems } from "@/lib/templates/sanitize-template-items";
import type { TemplateItemSnapshot } from "@/lib/types/phase3";

const baseItem: TemplateItemSnapshot = {
  activity_id: "act-1",
  quantity: 1,
  unit: "un",
  labor_hours: 0,
  labor_rate: 0,
  material_cost: 10,
  equipment_cost: 0,
  supplier_cost: 0,
  transport_cost: 0,
  subcontractor_cost: 0,
  unit_total: 10,
  line_total: 10,
  manual_override: false,
  override_value: null,
  sort_order: 0,
  group_label: null,
};

describe("sanitizeTemplateItems", () => {
  it("keeps valid activity links", () => {
    const result = sanitizeTemplateItems([baseItem], new Set(["act-1"]));
    expect(result.removedActivityLinks).toBe(0);
    expect(result.items[0].activity_id).toBe("act-1");
  });

  it("clears stale activity_id", () => {
    const result = sanitizeTemplateItems([baseItem], new Set());
    expect(result.removedActivityLinks).toBe(1);
    expect(result.items[0].activity_id).toBeNull();
  });
});
