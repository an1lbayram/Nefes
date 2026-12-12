import type { Locale } from "./i18n";
import { stageForDay, TREATMENT_DAYS } from "./plan";
import type { AppState } from "./schema";
import { addDays, DAY_CUTOFF_HOUR, daysBetween, instantInTrackingDay, localInstant, MINUTE, trackingDayKey, type DateKey } from "./time";

export interface PlannedTablet {
  dayKey: DateKey;
  treatmentDay: number;
  /** 1-based place within the day. */
  index: number;
  perDay: number;
  at: number;
}

/**
 * The tablet times the person's own plan gives from now to the end of
 * treatment: the first at their usual time (or when today's first was taken),
 * then one every plan interval, never more than the plan's daily limit and
 * never past the end of the tracking day. It repeats the plan; it adds nothing.
 */
export function plannedTablets(state: AppState, now: number): PlannedTablet[] {
  const { profile } = state;
  const today = trackingDayKey(now);
  const list: PlannedTablet[] = [];
  const firstDay = Math.max(1, daysBetween(profile.startDate, today) + 1);
  for (let treatmentDay = firstDay; treatmentDay <= TREATMENT_DAYS; treatmentDay++) {
    const stage = stageForDay(profile.plan, treatmentDay);
    if (!stage) continue;
    const dayKey = addDays(profile.startDate, treatmentDay - 1);
    const firstTaken = state.days[dayKey]?.entries.find((e) => e.slot === 0 && e.status === "taken");
    const start = firstTaken ? firstTaken.at : instantInTrackingDay(dayKey, profile.firstTabletTime);
    const dayEnd = localInstant(addDays(dayKey, 1), `${String(DAY_CUTOFF_HOUR).padStart(2, "0")}:00`);
    for (let i = 0; i < stage.maxPerDay; i++) {
      const at = start + i * stage.intervalMinutes * MINUTE;
      if (at >= dayEnd) break;
      if (at > now) list.push({ dayKey, treatmentDay, index: i + 1, perDay: stage.maxPerDay, at });
    }
  }
  return list;
}

const TEXT = {
  tr: {
    calendar: "Nefes tablet saatleri",
    summary: (day: number, i: number, n: number) => `Nefes: tablet saati (${day}. gün, ${i}/${n})`,
    description:
      "Planındaki saat. Günün ilk tabletini daha geç alırsan sonraki saatler de kayar; Nefes panelindeki saat esas alınır. Planı değiştirmeden önce hekimine ya da eczacına danış.",
  },
  en: {
    calendar: "Nefes tablet times",
    summary: (day: number, i: number, n: number) => `Nefes: tablet time (day ${day}, ${i}/${n})`,
    description:
      "A time from your plan. If you take the first tablet of the day later, the rest move too; the time on the Nefes dashboard is the one to follow. Talk to your doctor or pharmacist before changing your plan.",
  },
} as const;

const utcStamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** RFC 5545 text escaping. */
const escapeText = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Folds a content line to 75 octets, as RFC 5545 asks, without splitting a UTF-8 character. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (size + bytes > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

/**
 * An iCalendar file with one event per planned tablet and an alert at its
 * time. Times are written in UTC so every calendar shows them in local time.
 * Nothing in it leaves the device; the browser saves it as a download.
 */
export function buildIcs(tablets: PlannedTablet[], locale: Locale, now: number): string {
  const t = TEXT[locale];
  const stamp = utcStamp(now);
  // Grows with every download (minutes since 2026), so calendars take the newest times.
  const sequence = Math.max(0, Math.floor((now - Date.UTC(2026, 0, 1)) / MINUTE));
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nefes//Tablet times//" + locale.toUpperCase(),
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(t.calendar)}`,
  ];
  for (const tablet of tablets) {
    const summary = t.summary(tablet.treatmentDay, tablet.index, tablet.perDay);
    lines.push(
      "BEGIN:VEVENT",
      // One UID per planned place, so a newer file updates the same events instead of adding copies.
      `UID:nefes-${tablet.dayKey}-${tablet.index}@nefes-takip`,
      `SEQUENCE:${sequence}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${utcStamp(tablet.at)}`,
      `DTEND:${utcStamp(tablet.at + 5 * MINUTE)}`,
      `SUMMARY:${escapeText(summary)}`,
      `DESCRIPTION:${escapeText(t.description)}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(summary)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function icsFileName(locale: Locale): string {
  return locale === "en" ? "nefes-tablet-times.ics" : "nefes-tablet-saatleri.ics";
}
