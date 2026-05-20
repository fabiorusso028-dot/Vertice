import { DashboardHeader } from "@/components/layout/dashboard-header";
import { EstimateDetailLoader } from "@/components/estimate/estimate-detail-loader";
import { getSessionContext } from "@/lib/auth/get-session";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EstimateDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  if (!orgId) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        title="Orcamento"
        description="Editor de linhas e proposta"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <EstimateDetailLoader estimateId={id} orgId={orgId} />
      </main>
    </>
  );
}
