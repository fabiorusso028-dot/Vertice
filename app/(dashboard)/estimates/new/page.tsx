import Link from "next/link";

import { NewEstimateForm } from "@/components/estimate/new-estimate-form";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/get-session";
import { createClient } from "@/lib/supabase/server";

export default async function NewEstimatePage() {
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  let organization = null;
  if (orgId) {
    const supabase = await createClient();
    const { data } = await supabase.from("organizations").select("*").eq("id", orgId).single();
    organization = data;
  }

  return (
    <>
      <DashboardHeader
        title="Novo orcamento"
        description="Criar orcamento para um cliente"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Dados iniciais</CardTitle>
            <CardDescription>
              Depois de criar, adicione linhas a partir do catalogo de atividades.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {organization && session.userId ? (
              <NewEstimateForm organization={organization} userId={session.userId} />
            ) : (
              <p className="text-sm text-destructive">Nao foi possivel carregar a organizacao.</p>
            )}
            <Button asChild variant="outline" size="sm">
              <Link href="/estimates">Voltar a lista</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
