import Link from "next/link";

import { signUp } from "@/actions/auth.actions";
import { AuthField, AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold">Criar conta</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Registe a sua organização no Vértice
      </p>

      <AuthForm action={signUp} submitLabel="Registar">
        <AuthField id="fullName" label="Nome completo" name="fullName" autoComplete="name" />
        <AuthField id="orgName" label="Nome da empresa" name="orgName" />
        <AuthField id="email" label="Email" name="email" type="email" autoComplete="email" />
        <AuthField
          id="password"
          label="Palavra-passe"
          name="password"
          type="password"
          autoComplete="new-password"
        />
      </AuthForm>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </>
  );
}
