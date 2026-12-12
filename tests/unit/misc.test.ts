import { describe, expect, it } from "vitest";
import { noteForDay, DAILY_NOTES, DAILY_NOTES_EN } from "@/lib/messages";
import { formatRemaining, HEALTH_SOURCES, HEALTH_SOURCES_CHECKED, MILESTONES, milestoneAt, nextMilestone, reachedMilestones } from "@/lib/milestones";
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
    expect(new Set(MILESTONES.map((m) => m.id)).size).toBe(MILESTONES.length);
    expect(reachedMilestones(0)).toEqual([]);
    expect(nextMilestone(0)?.id).toBe("m20");
    expect(reachedMilestones(3 * DAY + HOUR).map((m) => m.id)).toEqual(["m20", "h1", "h8", "d1", "h48", "d3"]);
    expect(nextMilestone(400 * DAY)?.id).toBe("y5");
    expect(nextMilestone(16 * 366 * DAY)).toBeNull();
  });

  it("keep the ids that earlier versions stored as seen", () => {
    const ids = MILESTONES.map((m) => m.id);
    for (const id of ["d1", "d3", "w1", "w2", "d25", "m1", "m3", "m6", "y1"]) expect(ids).toContain(id);
  });

  it("give every body change in both languages with an official source", () => {
    const withBody = MILESTONES.filter((m) => m.body);
    expect(withBody.length).toBeGreaterThanOrEqual(12);
    for (const m of MILESTONES) {
      expect(m.title.tr && m.title.en && m.note.tr && m.note.en).toBeTruthy();
      if (!m.body) continue;
      expect(m.body.text.tr.length).toBeGreaterThan(20);
      expect(m.body.text.en.length).toBeGreaterThan(20);
      expect(m.body.sources.length).toBeGreaterThan(0);
      for (const id of m.body.sources) expect(HEALTH_SOURCES[id].url).toMatch(/^https:\/\/www\.(who\.int|nhs\.uk|cdc\.gov)\//);
    }
    expect(HEALTH_SOURCES_CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("never mention doses or medicine on the body cards", () => {
    for (const m of MILESTONES) {
      const text = `${m.body?.text.tr ?? ""} ${m.note.tr}`.toLowerCase();
      expect(text).not.toMatch(/doz|tablet|ilaç|nikitabs/);
      const en = `${m.body?.text.en ?? ""} ${m.note.en}`.toLowerCase();
      expect(en).not.toMatch(/dose|tablet|medicine|nikitabs/);
    }
  });

  it("formats the time left in both languages", () => {
    expect(formatRemaining(2 * DAY + 3 * HOUR, "tr")).toMatch(/gün/);
    expect(formatRemaining(2 * DAY + 3 * HOUR, "en")).toMatch(/day/);
  });
});

describe("daily notes", () => {
  it("are stable for a date and avoid trigger words", () => {
    const d = new Date(2026, 2, 5);
    expect(noteForDay(d)).toBe(noteForDay(new Date(2026, 2, 5, 23)));
    for (const note of DAILY_NOTES) expect(note.toLowerCase()).not.toMatch(/sigara|tütün|nikotin|duman/);
  });

  it("have an English note for every Turkish one, without trigger words", () => {
    expect(DAILY_NOTES_EN).toHaveLength(DAILY_NOTES.length);
    const d = new Date(2026, 2, 5);
    expect(DAILY_NOTES_EN).toContain(noteForDay(d, "en"));
    for (const note of DAILY_NOTES_EN) expect(note.toLowerCase()).not.toMatch(/smok|cigarette|tobacco|nicotine/);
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

describe("long milestones", () => {
  it("land on the same calendar date years later", () => {
    expect(milestoneAt(1000, MILESTONES[0])).toBe(1000 + MILESTONES[0].afterMs);
    const quit = new Date(2026, 11, 5, 8, 0).getTime();
    for (const id of ["y1", "y5", "y10", "y15"]) {
      const m = MILESTONES.find((x) => x.id === id)!;
      const at = new Date(milestoneAt(quit, m));
      expect([at.getMonth(), at.getDate(), at.getHours()]).toEqual([11, 5, 8]);
      expect(Math.abs(at.getTime() - quit - m.afterMs)).toBeLessThan(2 * DAY);
    }
  });
});
