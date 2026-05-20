import type {
  Activity,
  Database,
  EstimateItemRow,
  EstimateRow,
} from "@/lib/types/database";
import type { EstimateItem } from "@/lib/types/estimate";
import { computeLineTotals } from "@/lib/engines/line-item-calculator";

export function mapItemRowToEstimateItem(row: EstimateItemRow): EstimateItem {
  return {
    id: row.id,
    estimateId: row.estimate_id,
    activityId: row.activity_id,
    quantity: Number(row.quantity),
    unit: row.unit,
    laborHours: Number(row.labor_hours),
    laborRate: Number(row.labor_rate),
    materialCost: Number(row.material_cost),
    equipmentCost: Number(row.equipment_cost),
    supplierCost: Number(row.supplier_cost),
    transportCost: Number(row.transport_cost),
    subcontractorCost: Number(row.subcontractor_cost),
    unitTotal: Number(row.unit_total),
    lineTotal: Number(row.line_total),
    manualOverride: row.manual_override,
    overrideValue: row.override_value != null ? Number(row.override_value) : null,
    sortOrder: row.sort_order,
    groupLabel: row.group_label,
  };
}

export function buildLineFromActivity(
  activity: Activity,
  estimateId: string,
  quantity: number,
  sortOrder: number,
): Database["public"]["Tables"]["estimate_items"]["Insert"] {
  const laborHours = Number(activity.default_labor_hours) * quantity;
  const materialCost = Number(activity.default_material_cost) * quantity;
  const equipmentCost = Number(activity.default_equipment_cost) * quantity;

  const { unitTotal, lineTotal } = computeLineTotals({
    quantity,
    laborHours,
    laborRate: Number(activity.default_labor_rate),
    materialCost,
    equipmentCost,
    supplierCost: 0,
    transportCost: 0,
    subcontractorCost: 0,
  });

  return {
    estimate_id: estimateId,
    activity_id: activity.id,
    quantity,
    unit: activity.unit,
    labor_hours: laborHours,
    labor_rate: activity.default_labor_rate,
    material_cost: materialCost,
    equipment_cost: equipmentCost,
    supplier_cost: 0,
    transport_cost: 0,
    subcontractor_cost: 0,
    unit_total: unitTotal,
    line_total: lineTotal,
    manual_override: false,
    override_value: null,
    sort_order: sortOrder,
    group_label: activity.category,
  };
}

export type EstimateWithItems = EstimateRow & {
  items: EstimateItemRow[];
};
