import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";

type PageProps = {
  searchParams: Promise<{ redirect?: string }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const { redirect } = await searchParams;

  return (
    <>
      <h1 className="mb-1 text-xl font-semibold">Entrar</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Aceda a sua conta Vertice
      </p>

      <LoginForm redirectTo={redirect ?? "/"} />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/reset" className="text-primary hover:underline">
          Esqueceu a palavra-passe?
        </Link>
        {" · "}
        <Link href="/register" className="text-primary hover:underline">
          Criar conta
        </Link>
      </p>
    </>
  );
}
