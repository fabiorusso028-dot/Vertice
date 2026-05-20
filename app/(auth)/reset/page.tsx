import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ResetPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold">Recuperar palavra-passe</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Enviaremos um link de recuperacao para o seu email
      </p>

      <ResetPasswordForm />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/login" className="text-primary hover:underline">
          Voltar ao login
        </Link>
      </p>
    </>
  );
}
