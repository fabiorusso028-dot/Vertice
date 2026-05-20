export type ParsedDbError = {
  hint: string;
  isMissingTable: boolean;
};

function missingTable(hint: string): ParsedDbError {
  return { isMissingTable: true, hint };
}

export function parseDbError(message: string): ParsedDbError {
  const lower = message.toLowerCase();

  if (lower.includes("org_api_keys") || lower.includes("api_export_estimates")) {
    return missingTable("Execute supabase/migrations/010_api_integrations.sql no SQL Editor do Supabase.");
  }

  if (lower.includes("webhook_events") || lower.includes("list_webhooks_for_dispatch")) {
    return missingTable("Execute supabase/migrations/013_webhook_events.sql no SQL Editor do Supabase.");
  }

  if (
    lower.includes("org_webhooks") ||
    lower.includes("org_webhook_deliveries") ||
    lower.includes("dispatch_org_webhooks")
  ) {
    return missingTable("Execute supabase/migrations/010_api_integrations.sql no SQL Editor do Supabase.");
  }

  if (lower.includes("invite_org_member") || lower.includes("list_org_members")) {
    return missingTable("Execute supabase/migrations/011_org_member_invites.sql no SQL Editor do Supabase.");
  }

  if (
    lower.includes("org_memberships") ||
    lower.includes("switch_active_org") ||
    lower.includes("create_organization")
  ) {
    return missingTable(
      "Execute supabase/migrations/008_multi_org.sql e depois 009_multi_org_fix.sql no SQL Editor do Supabase.",
    );
  }

  if (lower.includes("share_token") || lower.includes("get_public_proposal")) {
    return missingTable("Execute supabase/migrations/007_proposal_public_portal.sql no SQL Editor do Supabase.");
  }

  if (
    lower.includes("relation") &&
    lower.includes("does not exist") &&
    (lower.includes("templates") || lower.includes("audit_log"))
  ) {
    return missingTable(
      "Execute supabase/migrations/005_phase3_templates_audit.sql e 006_phase3_audit_fix.sql no SQL Editor do Supabase.",
    );
  }

  if (
    lower.includes("relation") &&
    lower.includes("does not exist") &&
    (lower.includes("estimates") || lower.includes("estimate_items") || lower.includes("proposals"))
  ) {
    return missingTable("Execute supabase/migrations/004_estimates_schema.sql no SQL Editor do Supabase.");
  }

  if (lower.includes("fetch failed") || lower.includes("failed to fetch")) {
    return {
      isMissingTable: false,
      hint: "Falha de rede. Verifique ligacao/VPN ou SUPABASE_INSECURE_SSL=true em .env.local (so desenvolvimento).",
    };
  }

  if (lower.includes("permission denied") || lower.includes("row-level security")) {
    return {
      isMissingTable: false,
      hint: "Sem permissao (RLS). Confirme org_id no perfil e migracoes 001-010 aplicadas na ordem.",
    };
  }

  if (lower.includes("jwt") || lower.includes("not authenticated")) {
    return {
      isMissingTable: false,
      hint: "Sessao expirada. Faca login novamente.",
    };
  }

  return { isMissingTable: false, hint: message };
}
