import { send } from "@vercel/queue";
import { NextResponse } from "next/server";
import { loadKey, seal } from "@/server/crypto";
import { isSameOrigin, planDelays, REMINDER_TOPIC, scheduleRequestSchema, type QueuedReminder } from "@/server/reminders";

/**
 * Queues the remaining reminders for today. Nothing is stored: each reminder
 * is a delayed queue message holding a sealed copy of the push subscription.
 * Health data is never sent here, only the subscription and the times.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = scheduleRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const now = Date.now();
  const planned = planDelays(parsed.data.reminders, now);
  if (planned.length === 0) return NextResponse.json({ scheduled: 0 });

  try {
    const key = loadKey();
    const sealedSub = seal(parsed.data.subscription, key);
    await Promise.all(
      planned.map((r) =>
        send<QueuedReminder>(
          REMINDER_TOPIC,
          { sub: sealedSub, id: r.id, at: r.at, lang: parsed.data.lang ?? "tr" },
          {
            delaySeconds: r.delaySeconds,
            retentionSeconds: Math.min(604_800, r.delaySeconds + 3 * 3600),
          },
        ),
      ),
    );
  } catch (error) {
    console.error("reminder scheduling failed", (error as Error).name);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  return NextResponse.json({ scheduled: planned.length });
}
