import { createClient } from "@/lib/supabase/server";
import { itemsToTemplateSnapshot } from "@/lib/templates/snapshot";
import type { TemplateItemSnapshot, TemplateRow } from "@/lib/types/phase3";
export { itemsToTemplateSnapshot };

export async function listTemplates(orgId: string, includeArchived = false): Promise<TemplateRow[]> {
  const supabase = await createClient();

  let query = supabase
    .from("templates")
    .select("*")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false });

  if (!includeArchived) {
    query = query.eq("is_archived", false);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map(mapTemplateRow);
}

export async function getTemplate(orgId: string, templateId: string): Promise<TemplateRow | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("id", templateId)
    .eq("org_id", orgId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapTemplateRow(data);
}

function mapTemplateRow(row: Record<string, unknown>): TemplateRow {
  return {
    id: row.id as string,
    org_id: row.org_id as string,
    name: row.name as string,
    source_estimate_id: (row.source_estimate_id as string) ?? null,
    items: (row.items as TemplateItemSnapshot[]) ?? [],
    is_archived: Boolean(row.is_archived),
    created_at: row.created_at as string,
  };
}
