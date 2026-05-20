"use client";

import { useState } from "react";

import { AuthField } from "@/components/auth/auth-form";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setPending(true);

    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!email) {
      setError("Indique o seu email.");
      setPending(false);
      return;
    }

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset/update`,
    });

    setPending(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setSuccess("Enviamos um link de recuperacao para o seu email.");
    event.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <AuthField id="email" label="Email" name="email" type="email" autoComplete="email" />

      {error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      ) : null}
      {success ? (
        <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{success}</p>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "A processar..." : "Enviar link"}
      </Button>
    </form>
  );
}
