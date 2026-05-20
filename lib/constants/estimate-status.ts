export const ESTIMATE_STATUSES = ["draft", "review", "approved", "archived"] as const;

export type EstimateStatus = (typeof ESTIMATE_STATUSES)[number];

export const statusLabels: Record<EstimateStatus, string> = {
  draft: "Rascunho",
  review: "Revisao",
  approved: "Aprovado",
  archived: "Arquivado",
};

export const pipelineStatuses: EstimateStatus[] = ["draft", "review", "approved"];
