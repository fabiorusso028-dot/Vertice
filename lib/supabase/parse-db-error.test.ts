import { describe, expect, it } from "vitest";

import { parseDbError } from "@/lib/supabase/parse-db-error";

describe("parseDbError", () => {
  it("sugere migracao 010 para org_api_keys", () => {
    const result = parseDbError('relation "org_api_keys" does not exist');
    expect(result.isMissingTable).toBe(true);
    expect(result.hint).toContain("010_api_integrations");
  });

  it("sugere migracao 011 para invite_org_member", () => {
    const result = parseDbError("function invite_org_member does not exist");
    expect(result.isMissingTable).toBe(true);
    expect(result.hint).toContain("011_org_member_invites");
  });

  it("sugere migracoes 008 e 009 para org_memberships", () => {
    const result = parseDbError('relation "org_memberships" does not exist');
    expect(result.isMissingTable).toBe(true);
    expect(result.hint).toContain("008_multi_org");
    expect(result.hint).toContain("009_multi_org_fix");
  });

  it("indica rede para fetch failed", () => {
    const result = parseDbError("fetch failed");
    expect(result.isMissingTable).toBe(false);
    expect(result.hint).toMatch(/rede|SSL/i);
  });
});
