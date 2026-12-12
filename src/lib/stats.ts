import { stageForDay, TREATMENT_DAYS } from "./plan";
import type { AppState } from "./schema";
import { addDays, daysBetween, trackingDayKey, type DateKey } from "./time";

export interface DayStat {
  dayKey: DateKey;
  treatmentDay: number;
  taken: number;
  skipped: number;
  max: number | null;
}

/** One row per tracking day in the window ending today, newest last. */
export function dailyStats(state: AppState, now: number, windowDays: number): DayStat[] {
  const today = trackingDayKey(now);
  const rows: DayStat[] = [];
  for (let i = windowDays - 1; i >= 0; i--) {
    const dayKey = addDays(today, -i);
    const treatmentDay = daysBetween(state.profile.startDate, dayKey) + 1;
    const record = state.days[dayKey];
    const stage = treatmentDay >= 1 && treatmentDay <= TREATMENT_DAYS ? stageForDay(state.profile.plan, treatmentDay) : null;
    rows.push({
      dayKey,
      treatmentDay,
      taken: record?.entries.filter((e) => e.status === "taken").length ?? 0,
      skipped: record?.entries.filter((e) => e.status === "skipped").length ?? 0,
      max: stage?.maxPerDay ?? null,
    });
  }
  return rows;
}

export interface Totals {
  trackedDays: number;
  tabletsTaken: number;
  tabletsSkipped: number;
}

export function totals(state: AppState): Totals {
  let trackedDays = 0;
  let tabletsTaken = 0;
  let tabletsSkipped = 0;
  for (const record of Object.values(state.days)) {
    const taken = record.entries.filter((e) => e.status === "taken").length;
    if (taken > 0) trackedDays++;
    tabletsTaken += taken;
    tabletsSkipped += record.entries.length - taken;
  }
  return { trackedDays, tabletsTaken, tabletsSkipped };
}

/** Tracking days with records, newest first. */
export function recordedDays(state: AppState): DateKey[] {
  return Object.keys(state.days).sort().reverse();
}
