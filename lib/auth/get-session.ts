import { getActiveOrgId } from "@/lib/auth/active-org";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types/database";

export type SessionContext = {
  userId: string;
  email: string;
  profile: Profile | null;
  activeOrgId: string | null;
};

export async function getSessionContext(): Promise<SessionContext | null> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    let resolvedUser = user;

    if (!resolvedUser && !userError) {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      resolvedUser = session?.user ?? null;
    }

    if (!resolvedUser) {
      return null;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", resolvedUser.id)
      .maybeSingle();

    return {
      userId: resolvedUser.id,
      email: resolvedUser.email ?? "",
      profile,
      activeOrgId: getActiveOrgId(profile),
    };
  } catch {
    return null;
  }
}
