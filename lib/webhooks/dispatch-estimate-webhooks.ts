import { buildEstimateWebhookPayload } from "@/lib/webhooks/build-payload";
import { deliverWebhookHook, type HookDeliveryResult } from "@/lib/webhooks/deliver-hook";
import type { SupabaseClient } from "@supabase/supabase-js";

export type WebhookHookRow = {
  id: string;
  target_url: string;
  secret: string | null;
  events: string[] | null;
};

export type DispatchSummary = {
  dispatched: number;
  delivered: number;
  failed: number;
  results: HookDeliveryResult[];
  persisted: boolean;
};

function isMissingWebhookEventsTable(message: string): boolean {
  const lower = message.toLowerCase();
  return lower.includes("webhook_events") && lower.includes("does not exist");
}

export async function dispatchEstimateWebhooks(
  supabase: SupabaseClient,
  params: {
    orgId: string;
    estimateId: string;
    event: string;
    estimate: Record<string, unknown>;
    hooks: WebhookHookRow[];
  },
): Promise<DispatchSummary> {
  const { orgId, estimateId, event, estimate, hooks } = params;
  const matching = hooks.filter((hook) => (hook.events ?? []).includes(event));
  const payload = buildEstimateWebhookPayload(event, orgId, estimate);

  if (matching.length === 0) {
    return { dispatched: 0, delivered: 0, failed: 0, results: [], persisted: false };
  }

  const results: HookDeliveryResult[] = [];
  let persisted = true;

  for (const hook of matching) {
    const { data: eventRow, error: insertError } = await supabase
      .from("webhook_events")
      .insert({
        org_id: orgId,
        webhook_id: hook.id,
        estimate_id: estimateId,
        event_type: event,
        payload: payload as unknown as Record<string, unknown>,
        status: "pending",
      })
      .select("id")
      .maybeSingle();

    if (insertError) {
      if (isMissingWebhookEventsTable(insertError.message)) {
        persisted = false;
        const delivery = await deliverWebhookHook(hook, event, payload);
        results.push(delivery);
        continue;
      }
      results.push({
        hookId: hook.id,
        ok: false,
        status: 0,
        error: insertError.message,
      });
      continue;
    }

    const delivery = await deliverWebhookHook(hook, event, payload);
    results.push(delivery);

    if (eventRow?.id) {
      const now = new Date().toISOString();
      await supabase
        .from("webhook_events")
        .update({
          status: delivery.ok ? "delivered" : "failed",
          attempts: 1,
          last_attempted_at: now,
          delivered_at: delivery.ok ? now : null,
          last_error: delivery.error ?? null,
        })
        .eq("id", eventRow.id);
    }
  }

  const delivered = results.filter((r) => r.ok).length;
  return {
    dispatched: results.length,
    delivered,
    failed: results.length - delivered,
    results,
    persisted,
  };
}
