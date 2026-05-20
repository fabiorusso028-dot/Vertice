import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EstimatesPageClient } from "@/components/estimate/estimates-page-client";
import { getSessionContext } from "@/lib/auth/get-session";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function EstimatesPage() {
  const session = await getSessionContext();

  if (!session?.activeOrgId) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        title="Orcamentos"
        description="Orcamentos e propostas comerciais"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <EstimatesPageClient />
      </main>
    </>
  );
}
