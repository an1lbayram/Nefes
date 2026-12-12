/**
 * Time helpers. Every instant is stored as epoch milliseconds or an ISO string
 * in UTC; calendar days are computed in the device's own time zone, so
 * daylight-saving changes and travel are handled by the platform.
 */

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/**
 * A tracking day runs from 04:00 to 03:59 local time, so a tablet taken
 * at 00:30 after a late evening still belongs to the same day.
 */
export const DAY_CUTOFF_HOUR = 4;

export type DateKey = string; // YYYY-MM-DD

const pad = (n: number) => String(n).padStart(2, "0");

export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

/** The tracking day an instant belongs to. */
export function trackingDayKey(instant: number | Date): DateKey {
  const date = new Date(instant);
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours() - DAY_CUTOFF_HOUR, date.getMinutes());
  return toDateKey(shifted);
}

/** Whole calendar days from a to b (b - a), immune to DST. */
export function daysBetween(a: DateKey, b: DateKey): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / DAY);
}

export function addDays(key: DateKey, days: number): DateKey {
  const [y, m, d] = key.split("-").map(Number);
  return toDateKey(new Date(y, m - 1, d + days));
}

/** Treatment day (1-based) for an instant, or 0 before the start date. */
export function treatmentDayAt(startDate: DateKey, instant: number | Date): number {
  const diff = daysBetween(startDate, trackingDayKey(instant));
  return diff < 0 ? 0 : diff + 1;
}

/** Local midnight-based instant for a date key and "HH:MM" time. */
export function localInstant(key: DateKey, time = "00:00"): number {
  const [y, m, d] = key.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0).getTime();
}

export interface Elapsed {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function splitDuration(ms: number): Elapsed {
  const total = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(total / 1000);
  return {
    totalMs: total,
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

const timeFormatter = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });
const dateFormatter = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" });
const longDateFormatter = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });

export function formatTime(instant: number | string): string {
  return timeFormatter.format(new Date(instant));
}

export function formatDate(instant: number | string | DateKey): string {
  const value = typeof instant === "string" && isDateKey(instant) ? localInstant(instant) : instant;
  return dateFormatter.format(new Date(value));
}

export function formatLongDate(instant: number | string | DateKey): string {
  const value = typeof instant === "string" && isDateKey(instant) ? localInstant(instant) : instant;
  return longDateFormatter.format(new Date(value));
}

/** "HH:MM" for an input[type=time]. */
export function toTimeInput(instant: number | Date): string {
  const date = new Date(instant);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * The instant for "HH:MM" inside a tracking day. Times before the 04:00
 * cutoff belong to the night after the calendar date.
 */
export function instantInTrackingDay(dayKey: DateKey, time: string): number {
  const hour = Number(time.split(":")[0]);
  return localInstant(hour < DAY_CUTOFF_HOUR ? addDays(dayKey, 1) : dayKey, time);
}
