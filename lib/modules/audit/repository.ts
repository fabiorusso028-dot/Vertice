import { createClient } from "@/lib/supabase/server";
import type { AuditLogRow } from "@/lib/types/phase3";

export async function listAuditLog(orgId: string, limit = 50): Promise<AuditLogRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("audit_log")
    .select("*")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    org_id: row.org_id,
    table_name: row.table_name,
    record_id: row.record_id,
    action: row.action as AuditLogRow["action"],
    old_data: row.old_data as Record<string, unknown> | null,
    new_data: row.new_data as Record<string, unknown> | null,
    user_id: row.user_id,
    created_at: row.created_at,
  }));
}
