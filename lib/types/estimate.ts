/** Domain types for the estimate engine (Phase 1 stubs — full implementation in Phase 2). */

export type EstimateStatus = "draft" | "review" | "approved" | "archived";

export type EstimateItem = {
  id: string;
  estimateId: string;
  activityId: string | null;
  quantity: number;
  unit: string;
  laborHours: number;
  laborRate: number;
  materialCost: number;
  equipmentCost: number;
  supplierCost: number;
  transportCost: number;
  subcontractorCost: number;
  unitTotal: number;
  lineTotal: number;
  manualOverride: boolean;
  overrideValue: number | null;
  sortOrder: number;
  groupLabel: string | null;
};

export type CostBreakdown = {
  directCost: number;
  laborCost: number;
  materialCost: number;
  equipmentCost: number;
  supplierCost: number;
  transportCost: number;
  subcontractorCost: number;
  overheadCost: number;
  margin: number;
  finalPrice: number;
};

export type ProfitabilityMetrics = {
  grossMarginPct: number;
  netMarginPct: number;
  markupPct: number;
  costPerUnit: number;
};

/** Internal view — full dataset (dual-output pattern). */
export type InternalEstimate = {
  items: EstimateItem[];
  laborHours: number;
  directCost: number;
  overheadCost: number;
  margin: number;
  finalPrice: number;
  profitabilityAnalysis: ProfitabilityMetrics;
  internalNotes: string;
};

/** Client view — sanitised projection (Phase 2). */
export type ClientProposal = {
  sections: ProposalSection[];
  scopeIntro: string;
  exclusions: string[];
  observations: string;
  optionalItems: OptionalItem[];
  finalValue: number;
};

export type ProposalSection = {
  title: string;
  items: { description: string; quantity: number; unit: string }[];
};

export type OptionalItem = {
  description: string;
  value: number;
};
