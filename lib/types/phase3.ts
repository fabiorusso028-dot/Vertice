import type { Database } from "@/lib/types/database";

export type TemplateRow = {
  id: string;
  org_id: string;
  name: string;
  source_estimate_id: string | null;
  items: TemplateItemSnapshot[];
  is_archived: boolean;
  created_at: string;
};

export type TemplateItemSnapshot = Omit<
  Database["public"]["Tables"]["estimate_items"]["Insert"],
  "estimate_id"
>;

export type AuditLogRow = {
  id: string;
  org_id: string;
  table_name: string;
  record_id: string;
  action: "insert" | "update" | "delete";
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  user_id: string | null;
  created_at: string;
};
