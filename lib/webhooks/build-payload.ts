export type EstimateWebhookPayload = {
  event: string;
  org_id: string;
  estimate: Record<string, unknown>;
  sent_at: string;
};

export function buildEstimateWebhookPayload(
  event: string,
  orgId: string,
  estimate: Record<string, unknown>,
): EstimateWebhookPayload {
  return {
    event,
    org_id: orgId,
    estimate,
    sent_at: new Date().toISOString(),
  };
}
