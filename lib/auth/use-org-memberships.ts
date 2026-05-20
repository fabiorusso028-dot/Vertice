"use client";

import { useCallback, useEffect, useState } from "react";

import { getActiveOrgId } from "@/lib/auth/active-org";
import {
  isMigration008Needed,
  loadOrgMembershipsForUser,
  migration008Hint,
} from "@/lib/auth/load-org-memberships";
import { createClient } from "@/lib/supabase/client";
import type { Organization, Profile } from "@/lib/types/database";

export type OrgMembershipRow = {
  id: string;
  org_id: string;
  role: string;
  organizations: Organization | null;
};

export function useOrgMemberships() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [memberships, setMemberships] = useState<OrgMembershipRow[]>([]);
  const [allOrgs, setAllOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const activeOrgId = getActiveOrgId(profile);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setWarning(null);

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setLoading(false);
      setError(userError?.message ?? "Sessao invalida.");
      return;
    }

    const { data: profileRow, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError) {
      setLoading(false);
      setError(
        isMigration008Needed(profileError.message)
          ? migration008Hint()
          : profileError.message,
      );
      return;
    }

    setProfile(profileRow);

    const { memberships: loaded, error: membershipMessage } =
      await loadOrgMembershipsForUser(user.id, profileRow);

    if (membershipMessage && loaded.length === 0) {
      setLoading(false);
      setError(membershipMessage);
      return;
    }

    setMemberships(loaded);
    if (membershipMessage) {
      setWarning(membershipMessage);
    }

    if (profileRow?.is_platform_admin) {
      const { data: orgRows, error: orgsError } = await supabase
        .from("organizations")
        .select("*")
        .order("name");

      if (!orgsError) {
        setAllOrgs(orgRows ?? []);
      }
    } else {
      setAllOrgs([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function switchOrg(orgId: string) {
    if (orgId === activeOrgId) {
      return;
    }

    const supabase = createClient();
    const { error: rpcError } = await supabase.rpc("switch_active_org", {
      p_org_id: orgId,
    });

    if (rpcError) {
      if (isMigration008Needed(rpcError.message)) {
        throw new Error(migration008Hint());
      }
      throw new Error(rpcError.message);
    }

    await load();
    window.location.href = "/";
  }

  async function createOrg(name: string) {
    const supabase = createClient();
    const { data, error: rpcError } = await supabase.rpc("create_organization", {
      p_name: name.trim(),
    });

    if (rpcError) {
      if (isMigration008Needed(rpcError.message)) {
        throw new Error(migration008Hint());
      }
      throw new Error(rpcError.message);
    }

    await load();
    return data as string;
  }

  return {
    profile,
    memberships,
    allOrgs,
    activeOrgId,
    isPlatformAdmin: Boolean(profile?.is_platform_admin),
    loading,
    error,
    warning,
    refresh: load,
    switchOrg,
    createOrg,
  };
}
