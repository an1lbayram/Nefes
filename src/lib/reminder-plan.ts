import { getDayState, upcomingReminders } from "./doses";
import { TREATMENT_DAYS } from "./plan";
import type { AppState } from "./schema";
import { addDays, daysBetween, DAY, instantInTrackingDay, trackingDayKey } from "./time";

export interface PlannedReminder {
  id: string;
  at: number;
}

/** Reminders can be queued at most this far ahead; the rest wait for the next visit. */
export const REMINDER_HORIZON_MS = DAY;

/**
 * Reminders the device should have queued right now: the open slots of the
 * current day and the first tablet of the next treatment day.
 */
export function desiredReminders(state: AppState, now: number): PlannedReminder[] {
  const day = getDayState(state, now);
  const list: PlannedReminder[] = upcomingReminders(day, now);

  const tomorrow = addDays(trackingDayKey(now), 1);
  const tomorrowDay = daysBetween(state.profile.startDate, tomorrow) + 1;
  if (tomorrowDay >= 1 && tomorrowDay <= TREATMENT_DAYS && !state.days[tomorrow]) {
    list.push({ id: `${tomorrow}#0`, at: instantInTrackingDay(tomorrow, state.profile.firstTabletTime) });
  }

  // Today's first tablet, if the day has not started and its usual time is still ahead.
  if (day.phase === "active" && !day.started) {
    const at = instantInTrackingDay(day.dayKey, state.profile.firstTabletTime);
    if (at > now) list.push({ id: `${day.dayKey}#0`, at });
  }

  return list.filter((r) => r.at > now && r.at - now <= REMINDER_HORIZON_MS).sort((a, b) => a.at - b.at);
}

export interface ReminderDiff {
  /** Entries ("id@at") to keep in settings.scheduled after syncing. */
  next: string[];
  /** Reminders that still have to be queued. */
  toSchedule: PlannedReminder[];
  /** True when a queued reminder is no longer wanted, so the subscription must be renewed. */
  mustRenew: boolean;
}

export const scheduledKey = (r: PlannedReminder) => `${r.id}@${r.at}`;

export function parseScheduledKey(key: string): PlannedReminder | null {
  const [id, at] = key.split("@");
  const time = Number(at);
  return id && Number.isFinite(time) ? { id, at: time } : null;
}

/**
 * Compares what is queued with what should be. A queued reminder whose time
 * is still ahead but is no longer wanted (taken early, plan edited) can only
 * be cancelled by renewing the push subscription, after which everything
 * still wanted is queued again.
 */
export function diffReminders(scheduled: string[], desired: PlannedReminder[], now: number): ReminderDiff {
  const wanted = new Set(desired.map(scheduledKey));
  const live = scheduled.filter((key) => {
    const parsed = parseScheduledKey(key);
    return parsed !== null && parsed.at > now;
  });
  const next = desired.map(scheduledKey);
  if (live.some((key) => !wanted.has(key))) {
    return { next, toSchedule: desired, mustRenew: true };
  }
  const have = new Set(live);
  return { next, toSchedule: desired.filter((r) => !have.has(scheduledKey(r))), mustRenew: false };
}
