import { describe, expect, it } from "vitest";
import { computeSavings, formatMoney } from "@/lib/savings";
import { DAY } from "@/lib/time";

describe("computeSavings", () => {
  const input = { perDay: 20, packSize: 20, packPrice: 100 };

  it("computes daily, weekly, monthly and yearly estimates", () => {
    const s = computeSavings(input, 0);
    expect(s.daily).toBe(100);
    expect(s.weekly).toBe(700);
    expect(s.monthly).toBeCloseTo(3044);
    expect(s.yearly).toBe(36500);
    expect(s.soFar).toBe(0);
  });

  it("accumulates over time", () => {
    const s = computeSavings(input, 10.5 * DAY);
    expect(s.soFar).toBeCloseTo(1050);
    expect(s.itemsNotUsed).toBe(210);
    expect(s.packsNotBought).toBe(10);
  });

  it("never goes negative and survives odd input", () => {
    const s = computeSavings({ perDay: -1, packSize: 0, packPrice: -5 }, -DAY);
    expect(s.soFar).toBe(0);
    expect(s.daily).toBe(0);
  });

  it("formats Turkish lira", () => {
    expect(formatMoney(1050)).toMatch(/1\.050/);
    expect(formatMoney(1050)).toContain("₺");
  });
});
