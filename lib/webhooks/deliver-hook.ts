import type { EstimateWebhookPayload } from "@/lib/webhooks/build-payload";

export type WebhookTarget = {
  id: string;
  target_url: string;
  secret: string | null;
};

export type HookDeliveryResult = {
  hookId: string;
  ok: boolean;
  status: number;
  error?: string;
};

const DISPATCH_TIMEOUT_MS = 15_000;

export async function deliverWebhookHook(
  hook: WebhookTarget,
  event: string,
  payload: EstimateWebhookPayload,
): Promise<HookDeliveryResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DISPATCH_TIMEOUT_MS);

  try {
    const response = await fetch(hook.target_url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Vertice-Event": event,
        ...(hook.secret ? { "X-Vertice-Secret": hook.secret } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    return {
      hookId: hook.id,
      ok: response.ok,
      status: response.status,
      error: response.ok ? undefined : `HTTP ${response.status}`,
    };
  } catch (cause) {
    const message =
      cause instanceof Error && cause.name === "AbortError"
        ? "Timeout ao contactar o webhook."
        : "Falha de rede ao contactar o webhook.";
    return { hookId: hook.id, ok: false, status: 0, error: message };
  } finally {
    clearTimeout(timeout);
  }
}
