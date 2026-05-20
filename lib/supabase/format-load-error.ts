import { parseDbError } from "@/lib/supabase/parse-db-error";

/** Mensagem amigavel para mostrar ao utilizador apos erro Supabase. */
export function formatLoadErrorMessage(message: string): string {
  const parsed = parseDbError(message);
  if (parsed.isMissingTable) {
    return parsed.hint;
  }
  if (parsed.hint !== message) {
    return `${message} — ${parsed.hint}`;
  }
  return message;
}
