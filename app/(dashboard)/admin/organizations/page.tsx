import { OrganizationsAdmin } from "@/components/admin/organizations-admin";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { getSessionContext } from "@/lib/auth/get-session";

export default async function OrganizationsAdminPage() {
  const session = (await getSessionContext())!;

  return (
    <>
      <DashboardHeader
        title="Empresas"
        description="Multi-empresa — criar, mudar e gerir organizacoes"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <OrganizationsAdmin />
      </main>
    </>
  );
}
