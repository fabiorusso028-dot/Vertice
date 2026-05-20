import { DashboardHeader } from "@/components/layout/dashboard-header";
import { TemplatesPageContent } from "@/components/templates/templates-page-content";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/get-session";
import { notFound } from "next/navigation";

export default async function TemplatesPage() {
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  if (!orgId) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        title="Modelos"
        description="Reutilize estruturas de orcamento"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Modelos de orcamento</CardTitle>
            <CardDescription>Duplicar, arquivar e criar orcamentos a partir de modelos</CardDescription>
          </CardHeader>
          <CardContent>
            <TemplatesPageContent orgId={orgId} userId={session.userId} />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
