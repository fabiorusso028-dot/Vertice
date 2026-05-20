import { createClient } from "@/lib/supabase/server";
import type { Activity } from "@/lib/types/database";

export type ActivityFilters = {
  search?: string;
  includeArchived?: boolean;
};

export async function listActivities(
  orgId: string,
  filters: ActivityFilters = {},
): Promise<Activity[]> {
  const supabase = await createClient();

  let query = supabase
    .from("activities")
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

export async function getActivityById(
  orgId: string,
  id: string,
): Promise<Activity | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("activities")
    .select("*")
    .eq("org_id", orgId)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}
