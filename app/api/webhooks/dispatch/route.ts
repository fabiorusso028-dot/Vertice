import { NextResponse } from "next/server";

import { getActiveOrgId } from "@/lib/auth/active-org";
import { getSessionContext } from "@/lib/auth/get-session";
import { createClient } from "@/lib/supabase/server";
import { dispatchEstimateWebhooks } from "@/lib/webhooks/dispatch-estimate-webhooks";

type Body = {
  estimateId?: string;
  event?: string;
};

export async function POST(request: Request) {
  const session = await getSessionContext();
  const orgId = getActiveOrgId(session?.profile ?? null);

  if (!orgId) {
    return NextResponse.json({ error: "Nao autenticado." }, { status: 401 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Pedido invalido." }, { status: 400 });
  }

  const estimateId = body.estimateId;
  const event = body.event ?? "estimate.published";

  if (!estimateId) {
    return NextResponse.json({ error: "estimateId em falta." }, { status: 400 });
  }

  const supabase = await createClient();

  const [hooksResult, estimateResult] = await Promise.all([
    supabase.rpc("list_webhooks_for_dispatch", { p_org_id: orgId }),
    supabase
      .from("estimates")
      .select("id, code, name, status, version, client_name, updated_at")
      .eq("id", estimateId)
      .eq("org_id", orgId)
      .maybeSingle(),
  ]);

  if (hooksResult.error) {
    return NextResponse.json({ error: hooksResult.error.message }, { status: 500 });
  }

  if (!estimateResult.data) {
    return NextResponse.json({ error: "Orcamento nao encontrado." }, { status: 404 });
  }

  const summary = await dispatchEstimateWebhooks(supabase, {
    orgId,
    estimateId,
    event,
    estimate: estimateResult.data as Record<string, unknown>,
    hooks: hooksResult.data ?? [],
  });

  return NextResponse.json({
    dispatched: summary.dispatched,
    delivered: summary.delivered,
    failed: summary.failed,
    persisted: summary.persisted,
    results: summary.results.map((r) => ({
      id: r.hookId,
      ok: r.ok,
      status: r.status,
      error: r.error,
    })),
  });
}
