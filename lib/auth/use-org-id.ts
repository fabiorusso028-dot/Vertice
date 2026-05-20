"use client";

import { useCallback, useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";

export function useOrgId() {
  const [orgId, setOrgId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const resolve = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setOrgId(null);
      setLoading(false);
      setError(userError?.message ?? "Sessao invalida.");
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("org_id, active_org_id")
      .eq("user_id", user.id)
      .maybeSingle();

    setLoading(false);

    if (profileError) {
      setError(profileError.message);
      setOrgId(null);
      return null;
    }

    const id = profile?.active_org_id ?? profile?.org_id ?? null;
    setOrgId(id);
    if (!id) {
      setError("Perfil sem organizacao.");
    }
    return id;
  }, []);

  useEffect(() => {
    void resolve();
  }, [resolve]);

  return { orgId, loading, error, refresh: resolve };
}
