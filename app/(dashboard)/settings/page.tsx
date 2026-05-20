import Link from "next/link";
import { Plug } from "lucide-react";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { OrganizationSettingsSection } from "@/components/settings/organization-settings-section";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/get-session";

export default async function SettingsPage() {
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  return (
    <>
      <DashboardHeader
        title="Definicoes"
        description="Organizacao, conta e ligacoes externas"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Conta</CardTitle>
            <CardDescription>Dados do utilizador atual</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Utilizador:</span>{" "}
              {session.profile?.full_name ?? session.email}
            </p>
            <p>
              <span className="text-muted-foreground">Funcao:</span>{" "}
              {session.profile?.role ?? "\u2014"}
            </p>
          </CardContent>
        </Card>

        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Organizacao</CardTitle>
            <CardDescription>Overhead, margem e moeda padrao para novos orcamentos</CardDescription>
          </CardHeader>
          <CardContent>
            {orgId ? (
              <OrganizationSettingsSection orgId={orgId} />
            ) : (
              <p className="text-sm text-destructive">
                Nenhuma empresa ativa. Use o selector na barra lateral ou crie uma em Empresas.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plug className="h-5 w-5" />
              Integracoes
            </CardTitle>
            <CardDescription>
              Chaves API para exportar orcamentos e webhooks ao publicar uma versao.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link href="/settings/integrations">Abrir integracoes</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
