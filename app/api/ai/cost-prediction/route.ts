import { NextResponse } from "next/server";

import { generateCostInsight } from "@/lib/ai/generate-cost-insight";
import { getActiveOrgId } from "@/lib/auth/active-org";
import { getSessionContext } from "@/lib/auth/get-session";
import type { HistoricalCostStats } from "@/lib/estimates/historical-cost-stats";

type Body = {
  stats?: HistoricalCostStats;
  estimateName?: string;
  currency?: string;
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

  if (!body.stats || !body.estimateName) {
    return NextResponse.json({ error: "Parametros em falta." }, { status: 400 });
  }

  try {
    const result = await generateCostInsight(
      body.stats,
      body.estimateName,
      body.currency ?? "EUR",
    );
    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erro na previsao.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
