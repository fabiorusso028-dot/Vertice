import { describe, expect, it } from "vitest";

import { validateFinalPriceOverride } from "@/lib/validation/estimate";

describe("validateFinalPriceOverride", () => {
  it("rejects non-finite values", () => {
    expect(validateFinalPriceOverride(Number.NaN, 1000).error).toBeTruthy();
  });

  it("rejects negative and zero", () => {
    expect(validateFinalPriceOverride(-1, 1000).error).toBeTruthy();
    expect(validateFinalPriceOverride(0, 1000).error).toBeTruthy();
  });

  it("warns when price is below half of direct cost", () => {
    const result = validateFinalPriceOverride(400, 1000);
    expect(result.error).toBeNull();
    expect(result.warning).toBeTruthy();
  });

  it("accepts healthy override", () => {
    const result = validateFinalPriceOverride(1200, 1000);
    expect(result.error).toBeNull();
    expect(result.warning).toBeNull();
  });
});
