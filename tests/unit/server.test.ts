import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { loadKey, open, seal } from "@/server/crypto";
import { isAllowedPushEndpoint, isSameOrigin, isStale, notificationPayload, planDelays, scheduleRequestSchema } from "@/server/reminders";

describe("crypto", () => {
  const key = randomBytes(32);

  it("seals and opens", () => {
    const value = { endpoint: "https://fcm.googleapis.com/fcm/send/x", keys: { p256dh: "a", auth: "b" } };
    const sealed = seal(value, key);
    // Random base64url output can contain short words by chance, so check
    // for the plaintext itself and for its base64url form.
    expect(sealed).not.toContain("fcm.googleapis.com");
    expect(sealed).not.toContain(Buffer.from(JSON.stringify(value)).toString("base64url").slice(0, 24));
    expect(open(sealed, key)).toEqual(value);
  });

  it("rejects tampering and the wrong key", () => {
    const sealed = seal({ a: 1 }, key);
    const [iv, tag, body] = sealed.split(".");
    const flipped = body.slice(0, -2) + (body.endsWith("A") ? "BB" : "AA");
    expect(() => open([iv, tag, flipped].join("."), key)).toThrow();
    expect(() => open(sealed, randomBytes(32))).toThrow();
    expect(() => open("x.y", key)).toThrow();
  });

  it("requires a 32-byte key", () => {
    expect(() => loadKey(undefined)).toThrow();
    expect(() => loadKey(randomBytes(16).toString("base64"))).toThrow();
    expect(loadKey(randomBytes(32).toString("base64"))).toHaveLength(32);
  });
});

describe("reminder requests", () => {
  const subscription = {
    endpoint: "https://fcm.googleapis.com/fcm/send/abc",
    keys: { p256dh: "B".repeat(87), auth: "C".repeat(22) },
  };

  it("allows only known push services over https", () => {
    expect(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/1")).toBe(true);
    expect(isAllowedPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
    expect(isAllowedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/x")).toBe(true);
    expect(isAllowedPushEndpoint("https://db5p.notify.windows.com/w/?token=1")).toBe(true);
    expect(isAllowedPushEndpoint("http://fcm.googleapis.com/x")).toBe(false);
    expect(isAllowedPushEndpoint("https://evil.example.com/fcm.googleapis.com")).toBe(false);
    expect(isAllowedPushEndpoint("https://fcm.googleapis.com.evil.com/x")).toBe(false);
    expect(isAllowedPushEndpoint("not a url")).toBe(false);
  });

  it("validates the payload shape and size", () => {
    expect(scheduleRequestSchema.safeParse({ subscription, reminders: [{ id: "2026-03-02#1", at: 1 }] }).success).toBe(true);
    expect(scheduleRequestSchema.safeParse({ subscription, reminders: [{ id: "x", at: 1 }] }).success).toBe(false);
    const many = Array.from({ length: 9 }, (_, i) => ({ id: `2026-03-02#${i}`, at: 1 }));
    expect(scheduleRequestSchema.safeParse({ subscription, reminders: many }).success).toBe(false);
    expect(
      scheduleRequestSchema.safeParse({ subscription: { ...subscription, endpoint: "https://example.com/x" }, reminders: [] }).success,
    ).toBe(false);
  });

  it("drops past and far-future reminders", () => {
    const now = 1_000_000_000_000;
    const planned = planDelays(
      [
        { id: "a#1", at: now - 1000 },
        { id: "a#2", at: now + 60_000 },
        { id: "a#3", at: now + 25 * 3600_000 },
      ],
      now,
    );
    expect(planned).toEqual([{ id: "a#2", at: now + 60_000, delaySeconds: 60 }]);
  });

  it("uses neutral notification text with a per-slot tag", () => {
    const p = notificationPayload("2026-03-02#1", 5);
    expect(p.body).toBe("Takip zamanın geldi. Günlük planını kontrol etmek ister misin?");
    expect(`${p.title} ${p.body}`.toLowerCase()).not.toMatch(/sigara|tablet|nikitabs|ilaç/);
    expect(p.tag).toBe("slot-2026-03-02#1");
  });

  it("treats reminders more than 90 minutes late as stale", () => {
    expect(isStale(0, 89 * 60_000)).toBe(false);
    expect(isStale(0, 91 * 60_000)).toBe(true);
  });
});

describe("isSameOrigin", () => {
  const req = (url: string, headers: Record<string, string>) => new Request(url, { method: "POST", headers });
  it("accepts the site's own origin", () => {
    expect(isSameOrigin(req("https://nefes.example/api/reminders", { origin: "https://nefes.example" }))).toBe(true);
  });
  it("accepts the forwarded host behind a proxy", () => {
    expect(
      isSameOrigin(
        req("http://localhost:3000/api/reminders", { origin: "https://nefes.example", "x-forwarded-host": "nefes.example" }),
      ),
    ).toBe(true);
  });
  it("rejects other sites and missing origins", () => {
    expect(isSameOrigin(req("https://nefes.example/api/reminders", { origin: "https://evil.example" }))).toBe(false);
    expect(isSameOrigin(req("https://nefes.example/api/reminders", {}))).toBe(false);
    expect(isSameOrigin(req("https://nefes.example/api/reminders", { origin: "null" }))).toBe(false);
  });
});
