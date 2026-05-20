import { NextResponse } from "next/server";

import { parseBearerToken } from "@/lib/api/parse-api-key";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const apiKey = parseBearerToken(request);
  if (!apiKey) {
    return NextResponse.json(
      { error: "Cabecalho Authorization: Bearer <chave> obrigatorio." },
      { status: 401 },
    );
  }

  const { id } = await context.params;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("api_export_estimate", {
    p_key: apiKey,
    p_estimate_id: id,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Nao encontrado ou chave invalida." }, { status: 404 });
  }

  return NextResponse.json(data);
}
