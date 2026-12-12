import { handleCallback } from "@vercel/queue";
import { loadKey, open } from "@/server/crypto";
import { sendPush } from "@/server/push";
import { isStale, notificationPayload, type PushSubscriptionJSON, type QueuedReminder } from "@/server/reminders";

/**
 * Queue consumer: delivers one reminder when its delay ends. A subscription
 * that the browser replaced or removed answers 404/410 and the message is
 * dropped; this is how outdated reminders are cancelled without a database.
 */
export const POST = handleCallback<QueuedReminder>(
  async (message) => {
    if (isStale(message.at, Date.now())) return;
    let subscription: PushSubscriptionJSON;
    try {
      subscription = open<PushSubscriptionJSON>(message.sub, loadKey());
    } catch {
      return; // cannot be read; retrying will not help
    }
    const outcome = await sendPush(subscription, notificationPayload(message.id, message.at, message.lang === "en" ? "en" : "tr"));
    if (outcome === "retry") throw new Error("push service unavailable");
  },
  {
    retry: (_error, metadata) => {
      if (metadata.deliveryCount >= 4) return { acknowledge: true };
      return { afterSeconds: 30 * metadata.deliveryCount };
    },
  },
);
