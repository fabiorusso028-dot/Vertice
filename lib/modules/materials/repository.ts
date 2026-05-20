import { createClient } from "@/lib/supabase/server";
import type { Material } from "@/lib/types/database";

export type MaterialFilters = {
  search?: string;
  includeArchived?: boolean;
};

export async function listMaterials(
  orgId: string,
  filters: MaterialFilters = {},
): Promise<Material[]> {
  const supabase = await createClient();

  let query = supabase
    .from("materials")
    .select("*")
    .eq("org_id", orgId)
    .order("code", { ascending: true });

  if (!filters.includeArchived) {
    query = query.eq("is_archived", false);
  }

  if (filters.search) {
    query = query.or(
      `name.ilike.%${filters.search}%,code.ilike.%${filters.search}%`,
    );
  }

  const { data, error } = await query;

  if (error) throw error;
  return data ?? [];
}

export async function getMaterialById(
  orgId: string,
  id: string,
): Promise<Material | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("materials")
    .select("*")
    .eq("org_id", orgId)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}
