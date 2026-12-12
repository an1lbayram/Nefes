import { newId } from "./doses";
import type { Localized } from "./i18n";
import { CRAVING_TRIGGERS, MAX_CRAVINGS, type AppState, type Craving, type CravingTrigger } from "./schema";
import { DAY } from "./time";

export const TRIGGER_LABEL: Record<CravingTrigger, Localized> = {
  coffee: { tr: "Kahve, çay", en: "Coffee or tea" },
  meal: { tr: "Yemek sonrası", en: "After a meal" },
  stress: { tr: "Stres", en: "Stress" },
  boredom: { tr: "Can sıkıntısı", en: "Boredom" },
  alcohol: { tr: "Alkol", en: "Alcohol" },
  social: { tr: "Arkadaş ortamı", en: "With friends" },
  waking: { tr: "Uyanınca", en: "On waking" },
  work: { tr: "İş, ders", en: "Work or study" },
  driving: { tr: "Yolda", en: "Travelling" },
  other: { tr: "Başka", en: "Something else" },
};

export const INTENSITY_LABEL: Record<number, Localized> = {
  1: { tr: "Hafif", en: "Mild" },
  2: { tr: "Orta", en: "Moderate" },
  3: { tr: "Belirgin", en: "Noticeable" },
  4: { tr: "Güçlü", en: "Strong" },
  5: { tr: "Çok güçlü", en: "Very strong" },
};

export interface CravingInput {
  at: number;
  intensity: number;
  trigger: CravingTrigger;
}

/** Adds a craving, newest last; the oldest are dropped past MAX_CRAVINGS. */
export function addCraving(state: AppState, input: CravingInput): { state: AppState; entry: Craving } {
  const entry: Craving = {
    id: newId("c"),
    at: Math.max(0, Math.round(input.at)),
    intensity: Math.min(5, Math.max(1, Math.round(input.intensity))),
    trigger: CRAVING_TRIGGERS.includes(input.trigger) ? input.trigger : "other",
  };
  const cravings = [...state.cravings, entry].sort((a, b) => a.at - b.at).slice(-MAX_CRAVINGS);
  return { state: { ...state, cravings }, entry };
}

export function removeCraving(state: AppState, id: string): AppState {
  return { ...state, cravings: state.cravings.filter((c) => c.id !== id) };
}

export interface CravingInsights {
  total: number;
  lastWeek: number;
  /** Entries per local clock hour, 0–23. */
  byHour: number[];
  /** Most common triggers first; ties keep the fixed trigger order. */
  triggers: { trigger: CravingTrigger; count: number }[];
  /** Mean intensity, 1–5, or null with no entries. */
  averageIntensity: number | null;
  /** The three-hour stretch with the most entries (start hour, wraps past midnight), or null. */
  hardestWindow: { startHour: number; count: number } | null;
}

export function cravingInsights(
  cravings: Craving[],
  now: number,
  hourOf: (at: number) => number = (at) => new Date(at).getHours(),
): CravingInsights {
  const byHour = new Array<number>(24).fill(0);
  const counts = new Map<CravingTrigger, number>();
  let intensitySum = 0;
  let lastWeek = 0;
  for (const c of cravings) {
    byHour[hourOf(c.at)]++;
    counts.set(c.trigger, (counts.get(c.trigger) ?? 0) + 1);
    intensitySum += c.intensity;
    if (c.at > now - 7 * DAY && c.at <= now) lastWeek++;
  }
  const triggers = CRAVING_TRIGGERS.map((trigger) => ({ trigger, count: counts.get(trigger) ?? 0 }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count);

  let hardestWindow: CravingInsights["hardestWindow"] = null;
  for (let start = 0; start < 24; start++) {
    const count = byHour[start] + byHour[(start + 1) % 24] + byHour[(start + 2) % 24];
    if (count > 0 && (hardestWindow === null || count > hardestWindow.count)) hardestWindow = { startHour: start, count };
  }

  return {
    total: cravings.length,
    lastWeek,
    byHour,
    triggers,
    averageIntensity: cravings.length ? intensitySum / cravings.length : null,
    hardestWindow,
  };
}

/** "14:00–17:00" for a window start hour. */
export function formatHourWindow(startHour: number, hours = 3): string {
  const pad = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
  return `${pad(startHour)}–${pad(startHour + hours)}`;
}

/** Entries of the last 24 hours, newest first, for the quick list under the logger. */
export function recentCravings(cravings: Craving[], now: number, limit = 5): Craving[] {
  return cravings.filter((c) => c.at > now - DAY && c.at <= now + 60_000).slice(-limit).reverse();
}
