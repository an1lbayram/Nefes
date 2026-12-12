import * as webpush from "web-push";
import type { PushSubscriptionJSON } from "./reminders";

let configured = false;

function configure() {
  if (configured) return;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) throw new Error("VAPID environment variables are missing");
  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
}

export type SendOutcome = "sent" | "gone" | "retry";

export async function sendPush(subscription: PushSubscriptionJSON, payload: object, ttlSeconds = 3600): Promise<SendOutcome> {
  configure();
  try {
    await webpush.sendNotification(
      { endpoint: subscription.endpoint, keys: subscription.keys },
      JSON.stringify(payload),
      { TTL: ttlSeconds, urgency: "high" },
    );
    return "sent";
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    // 404/410: the browser dropped this subscription (or we replaced it on purpose).
    if (status === 404 || status === 410) return "gone";
    // 400/403/413: the request itself will never succeed.
    if (status === 400 || status === 403 || status === 413) return "gone";
    return "retry";
  }
}
