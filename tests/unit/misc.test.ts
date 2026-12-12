import { describe, expect, it } from "vitest";
import { noteForDay, DAILY_NOTES } from "@/lib/messages";
import { MILESTONES, nextMilestone, reachedMilestones } from "@/lib/milestones";
import { quitInstant } from "@/lib/quit";
import { recordFirstTablet, recordSlot } from "@/lib/doses";
import { dailyStats, recordedDays, totals } from "@/lib/stats";
import { DAY, HOUR } from "@/lib/time";
import { validateOnboarding } from "@/components/panel/Onboarding";
import { OFFICIAL_STAGES } from "@/lib/plan";
import { at, makeState } from "../helpers";

describe("milestones", () => {
  it("are ordered and reached in order", () => {
    const times = MILESTONES.map((m) => m.afterMs);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(reachedMilestones(0)).toEqual([]);
    expect(nextMilestone(0)?.id).toBe("d1");
    expect(reachedMilestones(3 * DAY + HOUR).map((m) => m.id)).toEqual(["d1", "d3"]);
    expect(nextMilestone(400 * DAY)).toBeNull();
  });
});

describe("daily notes", () => {
  it("are stable for a date and avoid trigger words", () => {
    const d = new Date(2026, 2, 5);
    expect(noteForDay(d)).toBe(noteForDay(new Date(2026, 2, 5, 23)));
    for (const note of DAILY_NOTES) expect(note.toLowerCase()).not.toMatch(/sigara|tütün|nikotin|duman/);
  });
});

describe("stats", () => {
  it("counts tracked days and tablets", () => {
    let state = recordFirstTablet(makeState(), at(2026, 3, 2, 8), at(2026, 3, 2, 8));
    state = recordSlot(state, "skipped", at(2026, 3, 2, 10, 5), at(2026, 3, 2, 10, 5));
    state = recordFirstTablet(state, at(2026, 3, 3, 8), at(2026, 3, 3, 8));
    expect(totals(state)).toEqual({ trackedDays: 2, tabletsTaken: 2, tabletsSkipped: 1 });
    expect(recordedDays(state)).toEqual(["2026-03-03", "2026-03-02"]);
    const rows = dailyStats(state, at(2026, 3, 3, 12), 7);
    expect(rows).toHaveLength(7);
    expect(rows[6]).toMatchObject({ dayKey: "2026-03-03", treatmentDay: 2, taken: 1, max: 6 });
    expect(rows[5]).toMatchObject({ dayKey: "2026-03-02", taken: 1, skipped: 1 });
    expect(rows[0].max).toBeNull();
  });
});

describe("quit instant", () => {
  it("uses local date and time", () => {
    expect(quitInstant({ quitDate: "2026-03-06", quitTime: "08:00" })).toBe(at(2026, 3, 6, 8));
  });
});

describe("onboarding validation", () => {
  const base = {
    startDate: "2026-03-02",
    firstTabletTime: "08:00",
    cigarettesPerDay: "20",
    packSize: "20",
    packPrice: "105,50",
    quitDate: "2026-03-06",
    quitTime: "08:00",
    planChoice: "kt" as const,
    confirmed: true,
  };
  const stages = OFFICIAL_STAGES.map((s) => ({ ...s }));

  it("accepts a valid form", () => {
    expect(validateOnboarding(base, stages)).toEqual({});
  });

  it("allows a quit date after day 5 (the user decides)", () => {
    expect(validateOnboarding({ ...base, quitDate: "2026-03-20" }, stages).quitDate).toBeUndefined();
  });

  it("requires the confirmation and sane numbers", () => {
    const errors = validateOnboarding({ ...base, confirmed: false, cigarettesPerDay: "0", packPrice: "abc" }, stages);
    expect(Object.keys(errors).sort()).toEqual(["cigarettesPerDay", "confirmed", "packPrice"]);
  });

  it("refuses a personal plan above the KT", () => {
    const bad = stages.map((s, i) => (i === 0 ? { ...s, maxPerDay: 8 } : s));
    expect(validateOnboarding({ ...base, planChoice: "doctor" }, bad).plan).toBeDefined();
  });
});
