import { ProposalPageLoader } from "@/components/proposal/proposal-page-loader";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { getSessionContext } from "@/lib/auth/get-session";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProposalPage({ params }: PageProps) {
  const { id } = await params;
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  if (!orgId) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        title="Proposta comercial"
        description="Vista cliente — sem custos internos"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6 print:p-0">
        <ProposalPageLoader estimateId={id} orgId={orgId} />
      </main>
    </>
  );
}
