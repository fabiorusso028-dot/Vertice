import type { EstimateItemRow } from "@/lib/types/database";
import type { TemplateItemSnapshot } from "@/lib/types/phase3";

export function itemsToTemplateSnapshot(items: EstimateItemRow[]): TemplateItemSnapshot[] {
  return items.map((item) => ({
    activity_id: item.activity_id,
    quantity: item.quantity,
    unit: item.unit,
    labor_hours: item.labor_hours,
    labor_rate: item.labor_rate,
    material_cost: item.material_cost,
    equipment_cost: item.equipment_cost,
    supplier_cost: item.supplier_cost,
    transport_cost: item.transport_cost,
    subcontractor_cost: item.subcontractor_cost,
    unit_total: item.unit_total,
    line_total: item.line_total,
    manual_override: item.manual_override,
    override_value: item.override_value,
    sort_order: item.sort_order,
    group_label: item.group_label,
  }));
}
