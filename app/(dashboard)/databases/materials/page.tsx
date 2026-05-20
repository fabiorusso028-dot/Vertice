import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MaterialsManager } from "@/components/databases/materials-manager";
import { DataTableShell } from "@/components/databases/data-table-shell";
import { getSessionContext } from "@/lib/auth/get-session";
import { listMaterials } from "@/lib/modules/materials/repository";

export default async function MaterialsPage() {
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  let materials: Awaited<ReturnType<typeof listMaterials>> = [];
  let loadError: string | null = null;

  if (orgId) {
    try {
      materials = await listMaterials(orgId);
    } catch (e) {
      loadError = e instanceof Error ? e.message : "Erro ao carregar materiais.";
    }
  }

  return (
    <>
      <DashboardHeader
        title="Materiais"
        description="Base de dados de materiais e precos unitarios"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <DataTableShell
          title="Catalogo de materiais"
          description="Materiais, unidades e precos"
        >
          {!orgId ? (
            <p className="text-sm text-destructive">
              Perfil sem organizacao. Execute a migracao Supabase e registe uma conta.
            </p>
          ) : loadError ? (
            <p className="text-sm text-destructive">{loadError}</p>
          ) : (
            <MaterialsManager materials={materials} />
          )}
        </DataTableShell>
      </main>
    </>
  );
}
