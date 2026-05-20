import { InternalPageLoader } from "@/components/proposal/internal-page-loader";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { getSessionContext } from "@/lib/auth/get-session";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function InternalEstimatePage({ params }: PageProps) {
  const { id } = await params;
  const session = (await getSessionContext())!;
  const orgId = session.activeOrgId;

  if (!orgId) {
    notFound();
  }

  return (
    <>
      <DashboardHeader
        title="Orcamento interno"
        description="Custos e margens — uso interno"
        session={session}
      />
      <main className="flex-1 overflow-y-auto p-6 print:p-0">
        <InternalPageLoader estimateId={id} orgId={orgId} />
      </main>
    </>
  );
}
