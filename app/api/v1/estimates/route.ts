import { NextResponse } from "next/server";

import { parseBearerToken } from "@/lib/api/parse-api-key";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const apiKey = parseBearerToken(request);
  if (!apiKey) {
    return NextResponse.json(
      { error: "Cabecalho Authorization: Bearer <chave> obrigatorio." },
      { status: 401 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("api_export_estimates", {
    p_key: apiKey,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Chave API invalida ou revogada." }, { status: 401 });
  }

  return NextResponse.json(data);
}
