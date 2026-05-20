import { NextResponse } from "next/server";

import { generateProposalField, type ProposalAiField } from "@/lib/ai/generate-proposal-content";
import { getActiveOrgId } from "@/lib/auth/active-org";
import { getSessionContext } from "@/lib/auth/get-session";
import { listActivities } from "@/lib/modules/activities/repository";
import { getEstimateWithItems } from "@/lib/modules/estimates/repository";
import { createClient } from "@/lib/supabase/server";

type Body = {
  estimateId?: string;
  field?: ProposalAiField;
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

  const { estimateId, field } = body;
  if (!estimateId || (field !== "scope" && field !== "exclusions")) {
    return NextResponse.json({ error: "Parametros em falta." }, { status: 400 });
  }

  try {
    const [estimateData, activities, orgResult] = await Promise.all([
      getEstimateWithItems(orgId, estimateId),
      listActivities(orgId),
      createClient().then((supabase) =>
        supabase.from("organizations").select("name").eq("id", orgId).single(),
      ),
    ]);

    if (!estimateData) {
      return NextResponse.json({ error: "Orcamento nao encontrado." }, { status: 404 });
    }

    const organizationName = orgResult.data?.name ?? "Organizacao";

    const result = await generateProposalField(
      field,
      estimateData,
      estimateData.items,
      activities,
      organizationName,
    );

    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erro ao gerar texto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
