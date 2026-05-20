import { IntegrationsSection } from "@/components/settings/integrations-section";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { getSessionContext } from "@/lib/auth/get-session";

export default async function IntegrationsPage() {
  const session = (await getSessionContext())!;

  return (
    <>
      <DashboardHeader
        title="Integracoes"
        description="API REST e webhooks para sistemas externos"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <IntegrationsSection />
      </main>
    </>
  );
}
