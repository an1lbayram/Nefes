/**
 * Visitor consent for optional storage and measurement.
 *
 * Nefes sets no cookies. What it keeps on the device (treatment records, this
 * choice, the offline page cache and, when reminders are on, the push
 * subscription) is needed for the site to work and is always on. The only
 * optional part is visit statistics (Vercel Web Analytics and Speed Insights),
 * which stay off until the visitor allows them.
 */

export const CONSENT_KEY = "nefes:consent";

/** Bump when the categories or what they cover change, so visitors are asked again. */
export const CONSENT_VERSION = 1;

/** A choice is asked again after this long, so it never silently lasts forever. */
export const CONSENT_MAX_AGE_DAYS = 365;

export type ConsentCategory = "statistics";

export type Consent = {
  version: number;
  decidedAt: string;
  statistics: boolean;
};

export function createConsent(choices: Record<ConsentCategory, boolean>, now: Date): Consent {
  return { version: CONSENT_VERSION, decidedAt: now.toISOString(), statistics: choices.statistics };
}

/**
 * Reads a stored choice. Anything unreadable, from an older version or older
 * than the maximum age counts as "not decided yet", so nothing optional runs.
 */
export function parseConsent(raw: string | null, now: Date): Consent | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const { version, decidedAt, statistics } = value as Record<string, unknown>;
  if (version !== CONSENT_VERSION || typeof statistics !== "boolean" || typeof decidedAt !== "string") return null;
  const decided = Date.parse(decidedAt);
  if (Number.isNaN(decided)) return null;
  const ageDays = (now.getTime() - decided) / 86_400_000;
  if (ageDays > CONSENT_MAX_AGE_DAYS) return null;
  return { version, decidedAt, statistics };
}

export function serializeConsent(consent: Consent): string {
  return JSON.stringify(consent);
}

export function allows(consent: Consent | null, category: ConsentCategory): boolean {
  return consent?.[category] === true;
}

const DECIDED_FORMAT = {
  tr: new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeStyle: "short" }),
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", hourCycle: "h23" }),
};

export function formatDecidedAt(decidedAt: string, locale: "tr" | "en" = "tr"): string {
  return DECIDED_FORMAT[locale].format(new Date(decidedAt));
}
