import { z } from "zod";
import { isDateKey } from "./time";

export const STORAGE_KEY = "nefes:v1";
export const SCHEMA_VERSION = 3;

/** What was going on when a craving came. Kept short so one tap logs it. */
export const CRAVING_TRIGGERS = ["coffee", "meal", "stress", "boredom", "alcohol", "social", "waking", "work", "driving", "other"] as const;
export type CravingTrigger = (typeof CRAVING_TRIGGERS)[number];
/** Oldest entries are dropped past this, so the store stays small. */
export const MAX_CRAVINGS = 2000;
/** "Why I'm quitting": the person's own reasons, shown first on the crisis page. */
export const MAX_REASONS = 8;
export const MAX_REASON_LENGTH = 120;
/** Things the person wants to tell their doctor or pharmacist. */
export const MAX_NOTES = 50;
export const MAX_NOTE_LENGTH = 300;

const dateKey = z.string().refine(isDateKey, "Geçerli bir tarih gir.");
const timeOfDay = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Saat SS:DD biçiminde olmalı.");

export const stageSchema = z.object({
  fromDay: z.number().int().min(1).max(25),
  toDay: z.number().int().min(1).max(25),
  intervalMinutes: z.number().int().min(1).max(24 * 60),
  maxPerDay: z.number().int().min(1).max(24),
});

export const planSchema = z.object({
  kind: z.enum(["official", "personal"]),
  stages: z.array(stageSchema).min(1).max(25),
});

export const profileSchema = z.object({
  startDate: dateKey,
  firstTabletTime: timeOfDay,
  cigarettesPerDay: z.number().min(1).max(200),
  packSize: z.number().int().min(1).max(100),
  packPrice: z.number().min(0).max(100_000),
  quitDate: dateKey,
  quitTime: timeOfDay,
  plan: planSchema,
  /** The person confirmed the plan with their doctor or pharmacist. */
  planConfirmed: z.boolean(),
  planSource: z.enum(["kt", "doctor", "pharmacist"]),
});

export const doseEntrySchema = z.object({
  id: z.string().min(1).max(64),
  /** Slot within the day: 0 is the first tablet of the day. */
  slot: z.number().int().min(0).max(23),
  status: z.enum(["taken", "skipped"]),
  /** When the person took or skipped it (epoch ms). */
  at: z.number().int().nonnegative(),
});

export const dayRecordSchema = z.object({
  treatmentDay: z.number().int().min(1).max(25),
  entries: z.array(doseEntrySchema).max(48),
});

export const settingsSchema = z.object({
  notifications: z.boolean(),
  /** Reminders queued on the server, as "YYYY-MM-DD#k@epochMs". */
  scheduled: z.array(z.string().max(32)).max(48),
  milestonesSeen: z.array(z.string().max(32)).max(64),
});

export const cravingSchema = z.object({
  id: z.string().min(1).max(64),
  /** When it came (epoch ms). */
  at: z.number().int().nonnegative(),
  /** 1 (mild) to 5 (very strong). */
  intensity: z.number().int().min(1).max(5),
  trigger: z.enum(CRAVING_TRIGGERS),
});

export const noteSchema = z.object({
  id: z.string().min(1).max(64),
  /** When it was written (epoch ms). */
  at: z.number().int().nonnegative(),
  text: z.string().trim().min(1).max(MAX_NOTE_LENGTH),
});

const reasonSchema = z.string().trim().min(1).max(MAX_REASON_LENGTH);

const baseState = {
  createdAt: z.number().int().nonnegative(),
  profile: profileSchema,
  days: z.record(dateKey, dayRecordSchema),
  settings: settingsSchema,
};

const cravingsField = z.array(cravingSchema).max(MAX_CRAVINGS);

export const appStateSchema = z.object({
  version: z.literal(SCHEMA_VERSION),
  ...baseState,
  cravings: cravingsField,
  reasons: z.array(reasonSchema).max(MAX_REASONS),
  notes: z.array(noteSchema).max(MAX_NOTES),
});

/** Version 2 had no reasons or notes. */
const appStateV2Schema = z.object({ version: z.literal(2), ...baseState, cravings: cravingsField });
/** Version 1 had no craving log either. Saved data and backups from both still load. */
const appStateV1Schema = z.object({ version: z.literal(1), ...baseState });

export type Profile = z.infer<typeof profileSchema>;
export type DoseEntry = z.infer<typeof doseEntrySchema>;
export type DayRecord = z.infer<typeof dayRecordSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Craving = z.infer<typeof cravingSchema>;
export type Note = z.infer<typeof noteSchema>;
export type AppState = z.infer<typeof appStateSchema>;

export const defaultSettings: Settings = { notifications: false, scheduled: [], milestonesSeen: [] };

/** Validates saved data of any known version and returns it in the current shape. */
export function parseAppState(raw: unknown): AppState | null {
  const current = appStateSchema.safeParse(raw);
  if (current.success) return current.data;
  const v2 = appStateV2Schema.safeParse(raw);
  if (v2.success) return { ...v2.data, version: SCHEMA_VERSION, reasons: [], notes: [] };
  const v1 = appStateV1Schema.safeParse(raw);
  if (v1.success) return { ...v1.data, version: SCHEMA_VERSION, cravings: [], reasons: [], notes: [] };
  return null;
}
