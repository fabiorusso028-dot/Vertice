import { DashboardPageClient } from "@/components/dashboard/dashboard-page-client";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { getSessionContext } from "@/lib/auth/get-session";

export default async function DashboardPage() {
  const session = (await getSessionContext())!;

  return (
    <>
      <DashboardHeader
        title="Dashboard"
        description="Visao geral da sua organizacao"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <DashboardPageClient orgId={session.activeOrgId} />
      </main>
    </>
  );
}
