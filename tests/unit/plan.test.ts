import { describe, expect, it } from "vitest";
import { formatInterval, OFFICIAL_PLAN, OFFICIAL_STAGES, officialStageForDay, stageForDay, validatePersonalPlan } from "@/lib/plan";

describe("official plan", () => {
  it("matches the KT dated 22.12.2022", () => {
    expect(OFFICIAL_STAGES.map((s) => [s.fromDay, s.toDay, s.intervalMinutes, s.maxPerDay])).toEqual([
      [1, 3, 120, 6],
      [4, 12, 150, 5],
      [13, 16, 180, 4],
      [17, 20, 300, 3],
      [21, 25, 360, 2],
    ]);
  });

  it("caps days 1-3 at 6 tablets, not 8", () => {
    expect(officialStageForDay(1)?.maxPerDay).toBe(6);
    expect(officialStageForDay(3)?.maxPerDay).toBe(6);
  });

  it("covers every day from 1 to 25 and nothing else", () => {
    for (let d = 1; d <= 25; d++) expect(stageForDay(OFFICIAL_PLAN, d)).not.toBeNull();
    expect(stageForDay(OFFICIAL_PLAN, 0)).toBeNull();
    expect(stageForDay(OFFICIAL_PLAN, 26)).toBeNull();
    expect(stageForDay(OFFICIAL_PLAN, 2.5)).toBeNull();
  });

  it("has no issues when validated as a personal plan", () => {
    expect(validatePersonalPlan(OFFICIAL_STAGES.map((s) => ({ ...s })))).toEqual([]);
  });
});

describe("validatePersonalPlan", () => {
  it("refuses 8 tablets on days 1-3 (the schedule the project started from)", () => {
    const stages = OFFICIAL_STAGES.map((s) => ({ ...s }));
    stages[0].maxPerDay = 8;
    const issues = validatePersonalPlan(stages);
    expect(issues).toHaveLength(1);
    expect(issues[0].message).toContain("üst sınır 6");
  });

  it("refuses an interval shorter than the KT", () => {
    const stages = OFFICIAL_STAGES.map((s) => ({ ...s }));
    stages[1].intervalMinutes = 120;
    expect(validatePersonalPlan(stages).some((i) => i.message.includes("en kısa aralık"))).toBe(true);
  });

  it("checks every day of a stage that spans two official stages", () => {
    // Days 1-5 at 2 h / 6 per day exceeds day 4's limits.
    const issues = validatePersonalPlan([
      { fromDay: 1, toDay: 5, intervalMinutes: 120, maxPerDay: 6 },
      { fromDay: 6, toDay: 25, intervalMinutes: 360, maxPerDay: 2 },
    ]);
    expect(issues.length).toBeGreaterThan(0);
  });

  it("accepts a stricter plan", () => {
    expect(
      validatePersonalPlan([
        { fromDay: 1, toDay: 12, intervalMinutes: 180, maxPerDay: 4 },
        { fromDay: 13, toDay: 25, intervalMinutes: 480, maxPerDay: 2 },
      ]),
    ).toEqual([]);
  });

  it("refuses gaps, overlaps, days after 25 and empty plans", () => {
    expect(validatePersonalPlan([])).toHaveLength(1);
    expect(validatePersonalPlan([{ fromDay: 2, toDay: 25, intervalMinutes: 360, maxPerDay: 2 }])[0].message).toContain("boş");
    expect(
      validatePersonalPlan([
        { fromDay: 1, toDay: 10, intervalMinutes: 150, maxPerDay: 5 },
        { fromDay: 8, toDay: 25, intervalMinutes: 360, maxPerDay: 2 },
      ]).some((i) => i.message.includes("çakışıyor")),
    ).toBe(true);
    expect(
      validatePersonalPlan([{ fromDay: 1, toDay: 30, intervalMinutes: 360, maxPerDay: 1 }]).some((i) => i.message.includes("25 gün")),
    ).toBe(true);
  });

  it("refuses non-integer or zero counts", () => {
    expect(validatePersonalPlan([{ fromDay: 1, toDay: 25, intervalMinutes: 360, maxPerDay: 0 }]).length).toBeGreaterThan(0);
    expect(validatePersonalPlan([{ fromDay: 1, toDay: 25, intervalMinutes: 360, maxPerDay: 1.5 }]).length).toBeGreaterThan(0);
  });
});

describe("formatInterval", () => {
  it("formats in Turkish", () => {
    expect(formatInterval(120)).toBe("2 saat");
    expect(formatInterval(150)).toBe("2,5 saat");
    expect(formatInterval(45)).toBe("45 dakika");
    expect(formatInterval(200)).toBe("3 saat 20 dakika");
  });
});
