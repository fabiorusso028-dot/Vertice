import { pipelineStatuses, statusLabels, type EstimateStatus } from "@/lib/constants/estimate-status";
import { computeEstimateProfitability } from "@/lib/estimates/compute-estimate-profitability";
import { createClient } from "@/lib/supabase/server";
import type { EstimateItemRow, EstimateRow } from "@/lib/types/database";

export type PipelineStatusCount = {
  status: EstimateStatus;
  label: string;
  count: number;
};

export type EstimatePipelineStats = {
  total: number;
  byStatus: PipelineStatusCount[];
  pipelineValue: number;
  approvedValue: number;
};

type EstimateWithItems = EstimateRow & { estimate_items: EstimateItemRow[] };

function sumEstimateValue(estimate: EstimateRow, items: EstimateItemRow[]): number {
  if (items.length === 0) return 0;
  return computeEstimateProfitability(estimate, items).finalPrice;
}

export async function getEstimatePipelineStats(orgId: string): Promise<EstimatePipelineStats> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("estimates")
    .select("*, estimate_items(*)")
    .eq("org_id", orgId)
    .order("updated_at", { ascending: false });

  if (error) throw error;

  const rows = (data ?? []) as EstimateWithItems[];
  const counts: Record<EstimateStatus, number> = {
    draft: 0,
    review: 0,
    approved: 0,
    archived: 0,
  };

  let pipelineValue = 0;
  let approvedValue = 0;

  for (const row of rows) {
    const status = row.status as EstimateStatus;
    if (status in counts) counts[status] += 1;

    const items = row.estimate_items ?? [];
    const value = sumEstimateValue(row, items);

    if (status === "draft" || status === "review") {
      pipelineValue += value;
    }
    if (status === "approved") {
      approvedValue += value;
    }
  }

  const byStatus = pipelineStatuses.map((status) => ({
    status,
    label: statusLabels[status],
    count: counts[status],
  }));

  return {
    total: rows.length,
    byStatus,
    pipelineValue,
    approvedValue,
  };
}
