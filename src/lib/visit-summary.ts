import { cravingInsights, type CravingInsights } from "./cravings";
import { stageForDay, TREATMENT_DAYS, type PlanStage } from "./plan";
import { quitInstant } from "./quit";
import type { AppState, Note } from "./schema";
import { addDays, daysBetween, trackingDayKey, type DateKey } from "./time";

export interface SummaryDay {
  dayKey: DateKey;
  treatmentDay: number;
  taken: number;
  skipped: number;
  /** The plan's daily limit that day. */
  max: number | null;
  /** Times of the tablets marked taken, in order. */
  takenAt: number[];
}

export interface VisitSummary {
  from: DateKey;
  to: DateKey;
  /** Treatment day today; 0 or less before the start, above 25 after the end. */
  treatmentDay: number;
  planKind: AppState["profile"]["plan"]["kind"];
  planSource: AppState["profile"]["planSource"];
  stages: PlanStage[];
  quitAt: number;
  days: SummaryDay[];
  taken: number;
  skipped: number;
  /** Days within the window with at least one tablet marked taken. */
  daysWithTablets: number;
  cravings: CravingInsights;
  notes: Note[];
}

/**
 * What the person recorded, laid out for a talk with their doctor or
 * pharmacist: from the treatment start (or the first record) to today.
 * It reports; it draws no conclusion and suggests nothing.
 */
export function visitSummary(state: AppState, now: number, hourOf?: (at: number) => number): VisitSummary {
  const { profile } = state;
  const today = trackingDayKey(now);
  const recorded = Object.keys(state.days).sort();
  const earliest = recorded[0] && recorded[0] < profile.startDate ? recorded[0] : profile.startDate;
  const treatmentEnd = addDays(profile.startDate, TREATMENT_DAYS - 1);
  const to = today < treatmentEnd ? today : treatmentEnd;
  const lastRecorded = recorded[recorded.length - 1];
  const end = lastRecorded && lastRecorded > to ? lastRecorded : to;

  const days: SummaryDay[] = [];
  if (earliest <= end) {
    const count = daysBetween(earliest, end) + 1;
    for (let i = 0; i < count; i++) {
      const dayKey = addDays(earliest, i);
      const treatmentDay = daysBetween(profile.startDate, dayKey) + 1;
      const entries = state.days[dayKey]?.entries ?? [];
      const takenAt = entries.filter((e) => e.status === "taken").map((e) => e.at).sort((a, b) => a - b);
      days.push({
        dayKey,
        treatmentDay,
        taken: takenAt.length,
        skipped: entries.length - takenAt.length,
        max: stageForDay(profile.plan, treatmentDay)?.maxPerDay ?? null,
        takenAt,
      });
    }
  }

  return {
    from: earliest,
    to: end,
    treatmentDay: daysBetween(profile.startDate, today) + 1,
    planKind: profile.plan.kind,
    planSource: profile.planSource,
    stages: profile.plan.stages,
    quitAt: quitInstant(profile),
    days,
    taken: days.reduce((n, d) => n + d.taken, 0),
    skipped: days.reduce((n, d) => n + d.skipped, 0),
    daysWithTablets: days.filter((d) => d.taken > 0).length,
    cravings: cravingInsights(state.cravings, now, hourOf),
    notes: [...state.notes].sort((a, b) => a.at - b.at),
  };
}
