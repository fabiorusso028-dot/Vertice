/** PDF interno servidor — use impressao na rota /estimates/[id]/internal. */

export async function generateInternalEstimatePdf(estimateId: string): Promise<string> {
  void estimateId;
  throw new Error(
    "PDF interno no servidor nao esta disponivel. Abra Orcamento → PDF interno e use Imprimir (Ctrl+P).",
  );
}
