import { z } from "zod";

/** Push services that browsers use today. Anything else is refused. */
export const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^android\.googleapis\.com$/,
  /^web\.push\.apple\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^push\.services\.mozilla\.com$/,
  /\.notify\.windows\.com$/,
  /\.push\.apple\.com$/,
];

export const REMINDER_TOPIC = "nefes-reminders";
export const MAX_REMINDERS_PER_REQUEST = 8;
/** Reminders are only queued for the current tracking day. */
export const MAX_DELAY_MS = 24 * 60 * 60 * 1000;
/** A reminder that arrives later than this is dropped rather than shown. */
export const STALE_AFTER_MS = 90 * 60 * 1000;

export function isAllowedPushEndpoint(endpoint: string): boolean {
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  return PUSH_HOSTS.some((re) => re.test(url.hostname));
}

export const subscriptionSchema = z.object({
  endpoint: z.string().url().max(1024).refine(isAllowedPushEndpoint, "Unsupported push service"),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({
    p256dh: z.string().min(20).max(256),
    auth: z.string().min(8).max(64),
  }),
});

export const scheduleRequestSchema = z.object({
  subscription: subscriptionSchema,
  reminders: z
    .array(
      z.object({
        id: z.string().regex(/^\d{4}-\d{2}-\d{2}#\d{1,2}$/),
        at: z.number().int().positive(),
      }),
    )
    .max(MAX_REMINDERS_PER_REQUEST),
  /** Interface language for the notification text; older clients send none. */
  lang: z.enum(["tr", "en"]).optional(),
});

export const testRequestSchema = z.object({
  subscription: subscriptionSchema,
  lang: z.enum(["tr", "en"]).optional(),
});

export type PushSubscriptionJSON = z.infer<typeof subscriptionSchema>;
export type ScheduleRequest = z.infer<typeof scheduleRequestSchema>;

export type NotificationLang = "tr" | "en";

export interface QueuedReminder {
  sub: string; // sealed subscription
  id: string;
  at: number;
  /** Missing on messages queued before English was added. */
  lang?: NotificationLang;
}

/** Splits requested reminders into those that can be queued and how long to wait. */
export function planDelays(reminders: ScheduleRequest["reminders"], now: number) {
  return reminders
    .filter((r) => r.at > now && r.at - now <= MAX_DELAY_MS)
    .map((r) => ({ ...r, delaySeconds: Math.max(0, Math.round((r.at - now) / 1000)) }));
}

const REMINDER_TEXT: Record<NotificationLang, { body: string; url: string }> = {
  tr: { body: "Takip zamanın geldi. Günlük planını kontrol etmek ister misin?", url: "/panel" },
  en: { body: "It's time to check in. Would you like to look at today's plan?", url: "/en/panel" },
};

const TEST_TEXT: Record<NotificationLang, { body: string; url: string }> = {
  tr: { body: "Bildirimler çalışıyor. Hatırlatmalar bu şekilde görünecek.", url: "/panel/ayarlar" },
  en: { body: "Notifications are working. Reminders will look like this.", url: "/en/panel/settings" },
};

/** Neutral wording on purpose: no product or habit words on a lock screen. */
export function notificationPayload(id: string, at: number, lang: NotificationLang = "tr") {
  const text = REMINDER_TEXT[lang] ?? REMINDER_TEXT.tr;
  return {
    title: "Nefes",
    body: text.body,
    tag: `slot-${id}`,
    url: text.url,
    at,
  };
}

export function testPayload(lang: NotificationLang = "tr") {
  const text = TEST_TEXT[lang] ?? TEST_TEXT.tr;
  return { title: "Nefes", body: text.body, tag: "test", url: text.url };
}

export function isStale(at: number, now: number): boolean {
  return now - at > STALE_AFTER_MS;
}

/** Same-origin check for browser POSTs. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host;
    // Behind a proxy request.url may carry an internal host, so the forwarded
    // or plain Host header is checked as well.
    const hosts = [request.headers.get("x-forwarded-host"), request.headers.get("host"), new URL(request.url).host];
    return hosts.some((h) => h !== null && h.split(",")[0].trim() === originHost);
  } catch {
    return false;
  }
}
