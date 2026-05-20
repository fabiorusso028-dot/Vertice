import { describe, expect, it } from "vitest";

import { money, moneySum, roundMoney } from "@/lib/engines/money";

describe("money", () => {
  it("sums without float drift", () => {
    const total = roundMoney(moneySum([money(0.1), money(0.2)]));
    expect(total).toBe(0.3);
    expect(0.1 + 0.2).not.toBe(0.3);
  });

  it("rounds half-up to two decimals", () => {
    expect(roundMoney(money("10.005"))).toBe(10.01);
    expect(roundMoney(money("10.004"))).toBe(10.0);
  });
});
