"use client";

export type PushSupport =
  | { supported: true }
  | { supported: false; reason: "no-service-worker" | "no-push" | "ios-needs-install" | "insecure" };

export function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function pushSupport(): PushSupport {
  if (typeof window === "undefined") return { supported: false, reason: "no-service-worker" };
  if (!window.isSecureContext) return { supported: false, reason: "insecure" };
  if (!("serviceWorker" in navigator)) return { supported: false, reason: "no-service-worker" };
  if (!("PushManager" in window) || !("Notification" in window)) {
    return { supported: false, reason: isIos() && !isStandalone() ? "ios-needs-install" : "no-push" };
  }
  return { supported: true };
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    return null;
  }
}

async function registration(): Promise<ServiceWorkerRegistration> {
  const reg = (await navigator.serviceWorker.getRegistration("/")) ?? (await registerServiceWorker());
  if (!reg) throw new Error("Hizmet çalışanı kaydedilemedi.");
  await navigator.serviceWorker.ready;
  return reg;
}

export async function getSubscription(): Promise<PushSubscription | null> {
  if (pushSupport().supported !== true) return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return reg ? reg.pushManager.getSubscription() : null;
}

/** Asks for permission (must run from a user gesture) and subscribes. */
export async function enablePush(): Promise<PushSubscription> {
  const support = pushSupport();
  if (!support.supported) throw new Error(support.reason);
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error(permission === "denied" ? "denied" : "dismissed");
  const reg = await registration();
  const existing = await reg.pushManager.getSubscription();
  if (existing) return existing;
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) throw new Error("missing-key");
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) });
}

export async function disablePush(): Promise<void> {
  const sub = await getSubscription();
  if (sub) await sub.unsubscribe();
}

/**
 * Replaces the subscription. Reminders queued for the old one then reach a
 * dead endpoint and are dropped, which is how outdated reminders are cancelled.
 */
export async function renewSubscription(): Promise<PushSubscription | null> {
  if (pushSupport().supported !== true || Notification.permission !== "granted") return null;
  const reg = await registration();
  const old = await reg.pushManager.getSubscription();
  if (old) await old.unsubscribe();
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) return null;
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) });
}

export async function scheduleReminders(
  subscription: PushSubscription,
  reminders: { id: string; at: number }[],
  lang: "tr" | "en" = "tr",
): Promise<number> {
  if (reminders.length === 0) return 0;
  const response = await fetch("/api/reminders", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON(), reminders, lang }),
  });
  if (!response.ok) throw new Error(`schedule-failed-${response.status}`);
  const data = (await response.json()) as { scheduled: number };
  return data.scheduled;
}

export async function sendTestPush(subscription: PushSubscription, lang: "tr" | "en" = "tr"): Promise<boolean> {
  const response = await fetch("/api/reminders/test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON(), lang }),
  });
  return response.ok;
}
