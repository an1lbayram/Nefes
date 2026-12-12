import { describe, expect, it } from "vitest";
import { adherence, currentTreatmentDay, hourDistribution, milestoneProgress, treatmentJourney } from "@/lib/charts";
import { recordFirstTablet, recordSlot } from "@/lib/doses";
import { quitInstant } from "@/lib/quit";
import { DAY } from "@/lib/time";
import { at, makeState } from "../helpers";

describe("chart data", () => {
  const recorded = () => {
    let state = recordFirstTablet(makeState(), at(2026, 3, 2, 8), at(2026, 3, 2, 8));
    state = recordSlot(state, "skipped", at(2026, 3, 2, 10, 5), at(2026, 3, 2, 10, 5));
    return recordFirstTablet(state, at(2026, 3, 3, 8, 30), at(2026, 3, 3, 8, 30));
  };

  it("builds the 25-day journey from the plan and records", () => {
    const journey = treatmentJourney(recorded());
    expect(journey).toHaveLength(25);
    expect(journey[0]).toMatchObject({ day: 1, dayKey: "2026-03-02", max: 6, taken: 1 });
    expect(journey[1]).toMatchObject({ day: 2, taken: 1 });
    expect(journey[24]).toMatchObject({ day: 25, dayKey: "2026-03-26", taken: 0 });
    expect(journey[24].max).toBeLessThanOrEqual(journey[0].max);
  });

  it("clamps the treatment day", () => {
    const state = makeState();
    expect(currentTreatmentDay(state, at(2026, 3, 1, 12))).toBe(0);
    expect(currentTreatmentDay(state, at(2026, 3, 4, 12))).toBe(3);
    expect(currentTreatmentDay(state, at(2026, 6, 1, 12))).toBe(25);
  });

  it("counts taken tablets by hour and the taken share", () => {
    const state = recorded();
    const hours = hourDistribution(state);
    expect(hours).toHaveLength(24);
    expect(hours[8]).toBe(2);
    expect(hours.reduce((a, b) => a + b, 0)).toBe(2);
    expect(adherence(state)).toEqual({ taken: 2, skipped: 1, ratio: 2 / 3 });
    expect(adherence(makeState()).ratio).toBeNull();
  });

  it("measures the way to the next milestone", () => {
    const state = makeState();
    const quit = quitInstant(state.profile);
    expect(milestoneProgress(state, quit - 1)).toBeNull();
    // Between the 8-hour and 24-hour milestones.
    expect(milestoneProgress(state, quit + DAY / 2)).toMatchObject({ title: { tr: "İlk 24 saat", en: "First 24 hours" }, share: 0.25 });
    // The 48-hour milestone is reached exactly; the way to 3 days starts.
    expect(milestoneProgress(state, quit + 2 * DAY)).toMatchObject({ title: { tr: "3 gün" }, share: 0 });
    expect(milestoneProgress(state, quit + 400 * DAY)).toMatchObject({ title: { en: "5 years" }, reachedAll: false });
    expect(milestoneProgress(state, quit + 20 * 366 * DAY)).toMatchObject({ reachedAll: true, share: 1 });
  });
});
