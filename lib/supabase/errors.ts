/** User-facing Supabase connection errors (safe for Edge and Node). */

export function formatSupabaseConnectionError(error: unknown): string {
  const cause =
    error instanceof Error && "cause" in error
      ? (error.cause as { code?: string; message?: string } | undefined)
      : undefined;

  const certError =
    cause?.code === "UNABLE_TO_GET_ISSUER_CERT_LOCALLY" ||
    cause?.message?.includes("unable to get local issuer certificate");

  if (certError) {
    return (
      "Erro de certificado SSL ao ligar ao Supabase (comum em redes corporativas). " +
      "Adicione SUPABASE_INSECURE_SSL=true ao .env.local e reinicie o servidor, " +
      "ou configure NODE_EXTRA_CA_CERTS com o certificado da sua empresa."
    );
  }

  if (error instanceof TypeError && String(error.message).includes("fetch failed")) {
    return (
      "Não foi possível ligar ao Supabase. Verifique NEXT_PUBLIC_SUPABASE_URL, " +
      "NEXT_PUBLIC_SUPABASE_ANON_KEY e a ligação à Internet."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Erro inesperado ao comunicar com o Supabase.";
}
