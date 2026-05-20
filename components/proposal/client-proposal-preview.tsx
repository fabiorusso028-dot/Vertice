import type { ClientProposal } from "@/lib/types/estimate";
import type { EstimateRow, Organization } from "@/lib/types/database";

type ClientProposalPreviewProps = {
  estimate: Pick<EstimateRow, "code" | "client_name">;
  organization: Pick<Organization, "name" | "currency">;
  proposal: ClientProposal;
  title: string;
};

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

export function ClientProposalPreview({
  estimate,
  organization,
  proposal,
  title,
}: ClientProposalPreviewProps) {
  return (
    <article className="proposal-print rounded-lg border bg-white p-8 text-foreground shadow-sm">
      <header className="mb-8 border-b pb-6">
        <p className="text-sm text-muted-foreground">{organization.name}</p>
        <h1 className="mt-1 text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ref. {estimate.code}
          {estimate.client_name ? ` · ${estimate.client_name}` : ""}
        </p>
      </header>

      {proposal.scopeIntro ? (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Ambito
          </h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{proposal.scopeIntro}</p>
        </section>
      ) : null}

      {proposal.sections.map((section) => (
        <section key={section.title} className="mb-6">
          <h2 className="mb-2 text-sm font-semibold">{section.title}</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2 pr-4">Descricao</th>
                <th className="py-2 text-right">Qtd</th>
                <th className="py-2 text-right">Un</th>
              </tr>
            </thead>
            <tbody>
              {section.items.map((item, index) => (
                <tr key={`${section.title}-${index}`} className="border-b border-dashed">
                  <td className="py-2 pr-4">{item.description}</td>
                  <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-2 text-right">{item.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      {proposal.exclusions.length > 0 ? (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-semibold">Exclusoes</h2>
          <ul className="list-inside list-disc text-sm text-muted-foreground">
            {proposal.exclusions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {proposal.observations ? (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-semibold">Observacoes</h2>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">{proposal.observations}</p>
        </section>
      ) : null}

      {proposal.optionalItems.length > 0 ? (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-semibold">Opcionais</h2>
          <ul className="space-y-1 text-sm">
            {proposal.optionalItems.map((item) => (
              <li key={item.description} className="flex justify-between gap-4">
                <span>{item.description}</span>
                <span className="tabular-nums">{formatMoney(item.value, organization.currency)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="mt-8 border-t pt-6">
        <div className="flex justify-between text-lg font-semibold">
          <span>Valor total</span>
          <span className="text-primary">
            {formatMoney(proposal.finalValue, organization.currency)}
          </span>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Documento gerado por Vertice. Valores sem IVA salvo indicacao em contrario.
        </p>
      </footer>
    </article>
  );
}
