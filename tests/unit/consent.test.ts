import { describe, expect, it } from "vitest";
import {
  allows,
  CONSENT_MAX_AGE_DAYS,
  CONSENT_VERSION,
  createConsent,
  formatDecidedAt,
  parseConsent,
  serializeConsent,
} from "@/lib/consent";

const now = new Date("2026-12-12T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000);

describe("consent", () => {
  it("round-trips a choice", () => {
    const consent = createConsent({ statistics: true }, now);
    expect(consent).toEqual({ version: CONSENT_VERSION, decidedAt: now.toISOString(), statistics: true });
    expect(parseConsent(serializeConsent(consent), now)).toEqual(consent);
  });

  it("treats a missing or unreadable choice as not decided", () => {
    for (const raw of [null, "", "nope", "null", "42", "[]", "{}"]) {
      expect(parseConsent(raw, now)).toBeNull();
    }
  });

  it("rejects wrong types and other versions", () => {
    const base = { version: CONSENT_VERSION, decidedAt: now.toISOString(), statistics: false };
    expect(parseConsent(JSON.stringify({ ...base, statistics: "yes" }), now)).toBeNull();
    expect(parseConsent(JSON.stringify({ ...base, decidedAt: "dün" }), now)).toBeNull();
    expect(parseConsent(JSON.stringify({ ...base, version: CONSENT_VERSION + 1 }), now)).toBeNull();
    expect(parseConsent(JSON.stringify({ ...base, version: 0 }), now)).toBeNull();
  });

  it("asks again once a choice is older than the maximum age", () => {
    const fresh = serializeConsent(createConsent({ statistics: true }, daysAgo(CONSENT_MAX_AGE_DAYS - 1)));
    const old = serializeConsent(createConsent({ statistics: true }, daysAgo(CONSENT_MAX_AGE_DAYS + 1)));
    expect(parseConsent(fresh, now)).not.toBeNull();
    expect(parseConsent(old, now)).toBeNull();
  });

  it("keeps a choice whose date is slightly in the future (clock changes)", () => {
    const ahead = serializeConsent(createConsent({ statistics: false }, new Date(now.getTime() + 3_600_000)));
    expect(parseConsent(ahead, now)?.statistics).toBe(false);
  });

  it("allows nothing optional until the visitor says yes", () => {
    expect(allows(null, "statistics")).toBe(false);
    expect(allows(createConsent({ statistics: false }, now), "statistics")).toBe(false);
    expect(allows(createConsent({ statistics: true }, now), "statistics")).toBe(true);
  });

  it("formats the decision time in Turkish", () => {
    expect(formatDecidedAt("2026-12-12T12:00:00Z")).toMatch(/12 Aralık 2026/);
  });
});
