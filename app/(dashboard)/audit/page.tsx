import { DashboardHeader } from "@/components/layout/dashboard-header";
import { AuditLogView } from "@/components/audit/audit-log-view";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/get-session";
import { notFound } from "next/navigation";

export default async function AuditPage() {
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  if (!orgId) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        title="Historico"
        description="Alteracoes a orcamentos (audit log)"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Registo de auditoria</CardTitle>
            <CardDescription>Ultimas 50 alteracoes em orcamentos</CardDescription>
          </CardHeader>
          <CardContent>
            <AuditLogView orgId={orgId} />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
