import Decimal from "decimal.js";

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

/** Parse a monetary amount for engine calculations. */
export function money(value: number | string | Decimal): Decimal {
  if (value instanceof Decimal) return value;
  const n = typeof value === "string" ? value.trim() : value;
  if (!Number.isFinite(n as number) && typeof n !== "string") {
    return new Decimal(0);
  }
  try {
    return new Decimal(n);
  } catch {
    return new Decimal(0);
  }
}

export function moneySum(values: Decimal[]): Decimal {
  return values.reduce((acc, v) => acc.plus(v), new Decimal(0));
}

/** Round to 2 decimal places for display and DB (EUR). */
export function roundMoney(value: Decimal): number {
  return value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
}
