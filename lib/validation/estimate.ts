/**
 * Shared estimate business rules (no I/O).
 */

export type FinalPriceOverrideValidation = {
  error: string | null;
  warning: string | null;
};

export function validateFinalPriceOverride(
  value: number,
  directCost: number,
): FinalPriceOverrideValidation {
  if (!Number.isFinite(value)) {
    return { error: "Indique um valor numerico valido.", warning: null };
  }

  if (value < 0) {
    return { error: "O preco final nao pode ser negativo.", warning: null };
  }

  if (value === 0) {
    return {
      error: "O preco final nao pode ser zero.",
      warning: null,
    };
  }

  if (directCost > 0 && value < directCost * 0.5) {
    return {
      error: null,
      warning:
        "O preco esta abaixo de 50% dos custos diretos. Confirme antes de enviar ao cliente.",
    };
  }

  return { error: null, warning: null };
}
