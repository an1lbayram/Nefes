import type { Locale, Localized } from "./i18n";
import { stageForDay, TREATMENT_DAYS, type PlanStage } from "./plan";
import type { AppState, DayRecord, DoseEntry } from "./schema";
import { addDays, DAY_CUTOFF_HOUR, localInstant, MINUTE, treatmentDayAt, trackingDayKey, type DateKey } from "./time";

const DOSE_ERRORS = {
  "no-plan": { tr: "Bugün için etkin bir plan yok.", en: "There is no active plan for today." },
  "already-started": { tr: "Bugünün ilk tableti zaten kayıtlı.", en: "Today's first tablet is already recorded." },
  "future": { tr: "İleri bir saat girilemez.", en: "A time in the future cannot be entered." },
  "wrong-day": { tr: "Saat bugünün takip gününe ait olmalı.", en: "The time must fall within today's tracking day." },
  "not-started": { tr: "Önce günün ilk tabletini kaydet.", en: "Record the first tablet of the day first." },
  "no-open-slot": { tr: "Bugün için açık bir kayıt kalmadı.", en: "There are no open entries left for today." },
  "not-due": { tr: "Bu kaydın planlı zamanı henüz gelmedi.", en: "The planned time for this entry has not come yet." },
  "max-reached": { tr: "Günlük üst sınıra ulaşıldı.", en: "The daily limit has been reached." },
  "not-added": { tr: "Kayıt eklenemedi.", en: "The entry could not be added." },
  "no-day": { tr: "Gün bulunamadı.", en: "Day not found." },
  "no-entry": { tr: "Kayıt bulunamadı.", en: "Entry not found." },
  "first-taken": { tr: "Günün ilk kaydı 'alındı' olmalı.", en: "The first entry of the day must be 'taken'." },
  "max-exceeded": { tr: "Günlük üst sınır aşılamaz.", en: "The daily limit cannot be exceeded." },
} satisfies Record<string, Localized>;

export type DoseErrorCode = keyof typeof DOSE_ERRORS;

/** An error whose message is Turkish by default; doseErrorText() gives either language. */
export class DoseError extends Error {
  readonly code: DoseErrorCode;
  constructor(code: DoseErrorCode) {
    super(DOSE_ERRORS[code].tr);
    this.code = code;
    this.name = "DoseError";
  }
}

export function doseErrorText(error: unknown, locale: Locale): string {
  if (error instanceof DoseError) return DOSE_ERRORS[error.code][locale];
  return locale === "en" ? "Something went wrong." : error instanceof Error ? error.message : "Bir şeyler ters gitti.";
}

/** A tablet logged within this many minutes before its planned time counts as on time. */
export const EARLY_TOLERANCE_MINUTES = 10;

export type SlotStatus = "taken" | "skipped" | "due" | "upcoming" | "unrecorded";

export interface Slot {
  id: string;
  index: number;
  dueAt: number;
  status: SlotStatus;
  entry?: DoseEntry;
}

export type DayPhase = "before-start" | "active" | "finished";

export interface DayState {
  phase: DayPhase;
  dayKey: DateKey;
  treatmentDay: number;
  stage: PlanStage | null;
  record: DayRecord | null;
  started: boolean;
  slots: Slot[];
  takenCount: number;
  maxReached: boolean;
  nextSlot: Slot | null;
  lastTakenAt: number | null;
}

export const slotId = (dayKey: DateKey, index: number) => `${dayKey}#${index}`;

/** Planned times for a day, counted from the first tablet of that day. */
export function buildSlots(dayKey: DateKey, record: DayRecord | null, stage: PlanStage, now: number): Slot[] {
  const first = record?.entries.find((e) => e.slot === 0 && e.status === "taken");
  if (!first) return [];
  const slots: Slot[] = [];
  const lastHandled = Math.max(...record!.entries.map((e) => e.slot));
  // Slots never spill into the next tracking day; elapsed time is real time, so DST does not shift them.
  const dayEnd = localInstant(addDays(dayKey, 1), `${String(DAY_CUTOFF_HOUR).padStart(2, "0")}:00`);
  for (let index = 0; index < stage.maxPerDay; index++) {
    const dueAt = first.at + index * stage.intervalMinutes * MINUTE;
    if (dueAt >= dayEnd && !record!.entries.some((e) => e.slot === index)) break;
    const entry = record!.entries.find((e) => e.slot === index);
    let status: SlotStatus;
    if (entry) status = entry.status;
    else if (index < lastHandled) status = "unrecorded";
    else status = dueAt <= now ? "due" : "upcoming";
    slots.push({ id: slotId(dayKey, index), index, dueAt, status, entry });
  }
  return slots;
}

export function getDayState(state: AppState, now: number): DayState {
  const { profile } = state;
  const dayKey = trackingDayKey(now);
  const treatmentDay = treatmentDayAt(profile.startDate, now);
  const phase: DayPhase = treatmentDay < 1 ? "before-start" : treatmentDay > TREATMENT_DAYS ? "finished" : "active";
  const stage = phase === "active" ? stageForDay(profile.plan, treatmentDay) : null;
  const record = state.days[dayKey] ?? null;
  const slots = stage ? buildSlots(dayKey, record, stage, now) : [];
  const takenEntries = record?.entries.filter((e) => e.status === "taken") ?? [];
  const takenCount = takenEntries.length;
  const maxReached = stage ? takenCount >= stage.maxPerDay : true;
  const lastTakenAt = takenEntries.length ? Math.max(...takenEntries.map((e) => e.at)) : null;
  const nextSlot = maxReached ? null : (slots.find((s) => s.status === "due" || s.status === "upcoming") ?? null);

  return {
    phase,
    dayKey,
    treatmentDay,
    stage,
    record,
    started: slots.length > 0,
    slots,
    takenCount,
    maxReached,
    nextSlot,
    lastTakenAt,
  };
}

export type TakeCheck =
  | { ok: true; warnings: TakeWarning[] }
  | { ok: false; reason: "no-plan" | "max-reached" | "not-started" | "future" };

export type TakeWarning =
  | { kind: "early"; dueAt: number }
  | { kind: "short-interval"; minutesSinceLast: number; intervalMinutes: number };

/** Can a tablet be recorded at `at` for the current day? Never suggests a dose. */
export function checkTake(day: DayState, at: number, now: number): TakeCheck {
  if (!day.stage) return { ok: false, reason: "no-plan" };
  if (at > now + MINUTE) return { ok: false, reason: "future" };
  if (day.maxReached) return { ok: false, reason: "max-reached" };
  if (!day.started) return { ok: true, warnings: [] };
  const warnings: TakeWarning[] = [];
  const target = targetSlotForTake(day, at);
  if (target && at < target.dueAt - EARLY_TOLERANCE_MINUTES * MINUTE) {
    warnings.push({ kind: "early", dueAt: target.dueAt });
  }
  if (day.lastTakenAt !== null) {
    const minutesSinceLast = Math.floor((at - day.lastTakenAt) / MINUTE);
    if (minutesSinceLast < day.stage.intervalMinutes) {
      warnings.push({ kind: "short-interval", minutesSinceLast, intervalMinutes: day.stage.intervalMinutes });
    }
  }
  return { ok: true, warnings };
}

let counter = 0;
export function newId(prefix = "e"): string {
  counter = (counter + 1) % 1_000_000;
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}${Date.now().toString(36)}${counter.toString(36)}${random}`;
}

/** Records the first tablet of the current tracking day. */
export function recordFirstTablet(state: AppState, at: number, now: number): AppState {
  const day = getDayState(state, now);
  if (!day.stage) throw new DoseError("no-plan");
  if (day.started) throw new DoseError("already-started");
  if (at > now + MINUTE) throw new DoseError("future");
  if (trackingDayKey(at) !== day.dayKey) throw new DoseError("wrong-day");
  const entry: DoseEntry = { id: newId(), slot: 0, status: "taken", at };
  return {
    ...state,
    days: { ...state.days, [day.dayKey]: { treatmentDay: day.treatmentDay, entries: [entry] } },
  };
}

/**
 * Records a slot as taken or not taken. The slot is the next open one; the
 * plan itself never moves, so a missed tablet never shifts or doubles the next.
 */
export function recordSlot(state: AppState, status: "taken" | "skipped", at: number, now: number): AppState {
  const day = getDayState(state, now);
  if (!day.started || !day.record) throw new DoseError("not-started");
  const slot = targetSlotForTake(day, at);
  if (!slot) throw new DoseError("no-open-slot");
  if (status === "skipped" && slot.dueAt > at + EARLY_TOLERANCE_MINUTES * MINUTE) {
    throw new DoseError("not-due");
  }
  if (status === "taken") {
    const check = checkTake(day, at, now);
    if (!check.ok) throw new DoseError(check.reason === "max-reached" ? "max-reached" : "not-added");
  }
  const entry: DoseEntry = { id: newId(), slot: slot.index, status, at };
  return {
    ...state,
    days: { ...state.days, [day.dayKey]: { ...day.record, entries: [...day.record.entries, entry] } },
  };
}

/**
 * The slot a tablet taken at `at` belongs to: the latest open slot whose
 * planned time has come, or the next open slot if it is early.
 */
export function targetSlotForTake(day: DayState, at: number): Slot | null {
  if (!day.nextSlot) return null;
  const open = day.slots.filter((s) => s.index >= day.nextSlot!.index && (s.status === "due" || s.status === "upcoming"));
  const reached = open.filter((s) => s.dueAt <= at + EARLY_TOLERANCE_MINUTES * MINUTE);
  return reached.length ? reached[reached.length - 1] : (open[0] ?? null);
}

/** Corrects the time or status of an entry. */
export function updateEntry(
  state: AppState,
  dayKey: DateKey,
  entryId: string,
  patch: Partial<Pick<DoseEntry, "at" | "status">>,
  now: number,
): AppState {
  const record = state.days[dayKey];
  if (!record) throw new DoseError("no-day");
  const entry = record.entries.find((e) => e.id === entryId);
  if (!entry) throw new DoseError("no-entry");
  if (patch.at !== undefined && patch.at > now + MINUTE) throw new DoseError("future");
  if (entry.slot === 0 && patch.status === "skipped") throw new DoseError("first-taken");
  if (patch.status === "taken" && entry.status !== "taken") {
    const stage = stageForDay(state.profile.plan, record.treatmentDay);
    const taken = record.entries.filter((e) => e.status === "taken").length;
    if (!stage || taken >= stage.maxPerDay) throw new DoseError("max-exceeded");
  }
  const entries = record.entries.map((e) => (e.id === entryId ? { ...e, ...patch } : e));
  return { ...state, days: { ...state.days, [dayKey]: { ...record, entries } } };
}

/** Deletes an entry. Deleting the first tablet clears the whole day. */
export function deleteEntry(state: AppState, dayKey: DateKey, entryId: string): AppState {
  const record = state.days[dayKey];
  if (!record) return state;
  const entry = record.entries.find((e) => e.id === entryId);
  if (!entry) return state;
  const days = { ...state.days };
  if (entry.slot === 0) {
    delete days[dayKey];
  } else {
    days[dayKey] = { ...record, entries: record.entries.filter((e) => e.id !== entryId) };
  }
  return { ...state, days };
}

/** Future reminder times for the current day, for slots still open. */
export function upcomingReminders(day: DayState, now: number): { id: string; at: number }[] {
  if (!day.started || day.maxReached) return [];
  return day.slots
    .filter((s) => s.status === "upcoming" && s.dueAt > now)
    .map((s) => ({ id: s.id, at: s.dueAt }));
}
