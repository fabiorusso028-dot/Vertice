import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ActivitiesManager } from "@/components/databases/activities-manager";
import { DataTableShell } from "@/components/databases/data-table-shell";
import { getSessionContext } from "@/lib/auth/get-session";
import { listActivities } from "@/lib/modules/activities/repository";

export default async function ActivitiesPage() {
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  let activities: Awaited<ReturnType<typeof listActivities>> = [];
  let loadError: string | null = null;

  if (orgId) {
    try {
      activities = await listActivities(orgId);
    } catch (e) {
      loadError = e instanceof Error ? e.message : "Erro ao carregar atividades.";
    }
  }

  return (
    <>
      <DashboardHeader
        title="Atividades"
        description="Base de dados de atividades para orcamentos"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <DataTableShell
          title="Catalogo de atividades"
          description="Codigos, unidades e custos padrao por atividade"
        >
          {!orgId ? (
            <p className="text-sm text-destructive">
              Perfil sem organizacao. Execute a migracao Supabase e registe uma conta.
            </p>
          ) : loadError ? (
            <p className="text-sm text-destructive">{loadError}</p>
          ) : (
            <ActivitiesManager activities={activities} />
          )}
        </DataTableShell>
      </main>
    </>
  );
}
