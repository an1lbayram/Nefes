import type { Localized } from "./i18n";
import { MILESTONES } from "./milestones";
import { stageForDay, TREATMENT_DAYS } from "./plan";
import { quitInstant } from "./quit";
import type { AppState } from "./schema";
import { addDays, treatmentDayAt, type DateKey } from "./time";

export interface JourneyDay {
  day: number;
  dayKey: DateKey;
  max: number;
  taken: number;
}

/** The 25 treatment days: the plan's daily limit and what was recorded. */
export function treatmentJourney(state: AppState): JourneyDay[] {
  const { startDate, plan } = state.profile;
  const days: JourneyDay[] = [];
  for (let day = 1; day <= TREATMENT_DAYS; day++) {
    const dayKey = addDays(startDate, day - 1);
    const record = state.days[dayKey];
    days.push({
      day,
      dayKey,
      max: stageForDay(plan, day)?.maxPerDay ?? 0,
      taken: record?.entries.filter((e) => e.status === "taken").length ?? 0,
    });
  }
  return days;
}

/** Treatment day for `now`, clamped to 0..25 (0 before the start). */
export function currentTreatmentDay(state: AppState, now: number): number {
  return Math.min(TREATMENT_DAYS, treatmentDayAt(state.profile.startDate, now));
}

/** Taken tablets per local clock hour (0–23). */
export function hourDistribution(state: AppState, hourOf: (at: number) => number = (at) => new Date(at).getHours()): number[] {
  const counts = new Array<number>(24).fill(0);
  for (const record of Object.values(state.days)) {
    for (const entry of record.entries) {
      if (entry.status === "taken") counts[hourOf(entry.at)]++;
    }
  }
  return counts;
}

export interface Adherence {
  taken: number;
  skipped: number;
  /** Share of recorded slots marked taken, 0..1; null with no records. */
  ratio: number | null;
}

export function adherence(state: AppState): Adherence {
  let taken = 0;
  let skipped = 0;
  for (const record of Object.values(state.days)) {
    for (const entry of record.entries) {
      if (entry.status === "taken") taken++;
      else skipped++;
    }
  }
  const all = taken + skipped;
  return { taken, skipped, ratio: all === 0 ? null : taken / all };
}

export interface MilestoneProgress {
  title: Localized;
  /** 0..1 of the way from the previous milestone (or the quit moment). */
  share: number;
  reachedAll: boolean;
}

export function milestoneProgress(state: AppState, now: number): MilestoneProgress | null {
  const elapsed = now - quitInstant(state.profile);
  if (elapsed < 0) return null;
  const index = MILESTONES.findIndex((m) => elapsed < m.afterMs);
  if (index === -1) return { title: MILESTONES[MILESTONES.length - 1].title, share: 1, reachedAll: true };
  const from = index === 0 ? 0 : MILESTONES[index - 1].afterMs;
  const to = MILESTONES[index].afterMs;
  return { title: MILESTONES[index].title, share: (elapsed - from) / (to - from), reachedAll: false };
}
