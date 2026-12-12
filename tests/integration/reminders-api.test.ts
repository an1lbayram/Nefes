import { randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sent: { topic: string; payload: { sub: string; id: string; at: number }; options: { delaySeconds: number; retentionSeconds: number } }[] = [];
let captured: ((message: { sub: string; id: string; at: number }) => Promise<void>) | null = null;

vi.mock("@vercel/queue", () => ({
  send: vi.fn(async (topic: string, payload: never, options: never) => {
    sent.push({ topic, payload, options });
    return { messageId: "m1" };
  }),
  handleCallback: (handler: (m: never, meta: never) => Promise<void>) => {
    captured = (m) => handler(m as never, { deliveryCount: 1 } as never);
    return async () => new Response(null, { status: 200 });
  },
}));

const pushes: { endpoint: string; body: string }[] = [];
let pushStatus: number | null = null;
vi.mock("web-push", () => ({
  setVapidDetails: vi.fn(),
  sendNotification: vi.fn(async (sub: { endpoint: string }, body: string) => {
    if (pushStatus) throw Object.assign(new Error("push"), { statusCode: pushStatus });
    pushes.push({ endpoint: sub.endpoint, body });
  }),
}));

process.env.REMINDER_PAYLOAD_KEY = randomBytes(32).toString("base64");
process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY = "pub";
process.env.VAPID_PRIVATE_KEY = "priv";
process.env.VAPID_SUBJECT = "https://nefes.example";

const subscription = {
  endpoint: "https://fcm.googleapis.com/fcm/send/abc",
  keys: { p256dh: "B".repeat(87), auth: "C".repeat(22) },
};

function post(url: string, body: unknown, origin = "https://nefes.example") {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/reminders", () => {
  beforeEach(() => {
    sent.length = 0;
    pushes.length = 0;
    pushStatus = null;
  });

  it("queues each future reminder with a delay and a sealed subscription", async () => {
    const { POST } = await import("@/app/api/reminders/route");
    const now = Date.now();
    const res = await POST(
      post("https://nefes.example/api/reminders", {
        subscription,
        reminders: [
          { id: "2026-03-02#1", at: now + 120_000 },
          { id: "2026-03-02#2", at: now - 1000 },
        ],
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ scheduled: 1 });
    expect(sent).toHaveLength(1);
    expect(sent[0].topic).toBe("nefes-reminders");
    expect(sent[0].options.delaySeconds).toBeGreaterThanOrEqual(119);
    expect(sent[0].options.retentionSeconds).toBeLessThanOrEqual(604_800);
    expect(sent[0].payload.sub).not.toContain("fcm.googleapis.com");
    expect(JSON.stringify(sent[0].payload)).not.toMatch(/tablet|sigara|nikitabs/i);
  });

  it("refuses other origins, bad JSON and bad payloads", async () => {
    const { POST } = await import("@/app/api/reminders/route");
    expect((await POST(post("https://nefes.example/api/reminders", { subscription, reminders: [] }, "https://evil.example"))).status).toBe(403);
    expect((await POST(post("https://nefes.example/api/reminders", "{nope"))).status).toBe(400);
    expect((await POST(post("https://nefes.example/api/reminders", { subscription: {}, reminders: [] }))).status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  it("delivers through the queue consumer and drops stale or gone reminders", async () => {
    const { POST } = await import("@/app/api/reminders/route");
    await import("@/app/api/queues/reminder/route");
    const now = Date.now();
    await POST(post("https://nefes.example/api/reminders", { subscription, reminders: [{ id: "2026-03-02#1", at: now + 60_000 }] }));
    const message = { ...sent[0].payload, at: now };
    await captured!(message);
    expect(pushes).toHaveLength(1);
    expect(pushes[0].endpoint).toBe(subscription.endpoint);
    expect(JSON.parse(pushes[0].body).tag).toBe("slot-2026-03-02#1");

    await captured!({ ...message, at: now - 2 * 3600_000 });
    expect(pushes).toHaveLength(1);

    pushStatus = 410;
    await expect(captured!(message)).resolves.toBeUndefined();

    pushStatus = 503;
    await expect(captured!(message)).rejects.toThrow();

    pushStatus = null;
    await expect(captured!({ ...message, sub: "broken.payload.x" })).resolves.toBeUndefined();
  });

  it("keeps the interface language for the notification text", async () => {
    const { POST } = await import("@/app/api/reminders/route");
    await import("@/app/api/queues/reminder/route");
    const now = Date.now();
    await POST(post("https://nefes.example/api/reminders", { subscription, lang: "en", reminders: [{ id: "2026-03-02#1", at: now + 60_000 }] }));
    expect(sent[0].payload).toMatchObject({ lang: "en" });
    await captured!({ ...sent[0].payload, at: now });
    const body = JSON.parse(pushes[0].body);
    expect(body.url).toBe("/en/panel");
    expect(body.body).toMatch(/^It's time to check in/);
    expect((await POST(post("https://nefes.example/api/reminders", { subscription, lang: "de", reminders: [] }))).status).toBe(400);
  });
});

describe("POST /api/reminders/test", () => {
  it("sends one neutral push to a valid subscription", async () => {
    const { POST } = await import("@/app/api/reminders/test/route");
    pushes.length = 0;
    const res = await POST(post("https://nefes.example/api/reminders/test", { subscription }));
    expect(res.status).toBe(200);
    expect(pushes).toHaveLength(1);
    expect((await POST(post("https://nefes.example/api/reminders/test", { subscription }, "https://evil.example"))).status).toBe(403);
  });

  it("sends the test push in English when asked", async () => {
    const { POST } = await import("@/app/api/reminders/test/route");
    pushes.length = 0;
    await POST(post("https://nefes.example/api/reminders/test", { subscription, lang: "en" }));
    expect(JSON.parse(pushes[0].body).url).toBe("/en/panel/settings");
  });
});
