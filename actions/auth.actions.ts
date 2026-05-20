"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { formatSupabaseConnectionError } from "@/lib/supabase/errors";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
  success?: string;
};

export async function signIn(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirect") ?? "/");

  if (!email || !password) {
    return { error: "Email e palavra-passe são obrigatórios." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return { error: error.message };
    }
  } catch (error) {
    return { error: formatSupabaseConnectionError(error) };
  }

  revalidatePath("/", "layout");
  redirect(redirectTo);
}

export async function signUp(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const orgName = String(formData.get("orgName") ?? "").trim();

  if (!email || !password || !fullName || !orgName) {
    return { error: "Todos os campos são obrigatórios." };
  }

  if (password.length < 8) {
    return { error: "A palavra-passe deve ter pelo menos 8 caracteres." };
  }

  let hasSession = false;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          org_name: orgName,
        },
      },
    });

    if (error) {
      return { error: error.message };
    }

    hasSession = Boolean(data.session);
  } catch (error) {
    return { error: formatSupabaseConnectionError(error) };
  }

  if (hasSession) {
    revalidatePath("/", "layout");
    redirect("/");
  }

  return {
    success:
      "Conta criada. Verifique o seu email para confirmar o registo (se a confirmação estiver ativa no Supabase).",
  };
}

export async function resetPassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    return { error: "Indique o seu email." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/reset/update`,
    });

    if (error) {
      return { error: error.message };
    }

    return { success: "Enviámos um link de recuperação para o seu email." };
  } catch (error) {
    return { error: formatSupabaseConnectionError(error) };
  }
}

export async function signOut() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Still redirect if sign-out request fails (e.g. TLS)
  }
  revalidatePath("/", "layout");
  redirect("/login");
}
