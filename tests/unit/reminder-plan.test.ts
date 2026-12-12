import { describe, expect, it } from "vitest";
import { recordFirstTablet, recordSlot } from "@/lib/doses";
import { desiredReminders, diffReminders, parseScheduledKey, scheduledKey } from "@/lib/reminder-plan";
import { formatTime } from "@/lib/time";
import { at, makeState } from "../helpers";

const DAY1 = (h: number, m = 0) => at(2026, 3, 2, h, m);

describe("desiredReminders", () => {
  it("includes today's open slots and tomorrow's first tablet", () => {
    const state = recordFirstTablet(makeState(), DAY1(8), DAY1(8));
    const list = desiredReminders(state, DAY1(9));
    expect(list.map((r) => r.id)).toEqual([
      "2026-03-02#1",
      "2026-03-02#2",
      "2026-03-02#3",
      "2026-03-02#4",
      "2026-03-02#5",
      "2026-03-03#0",
    ]);
    expect(formatTime(list[list.length - 1].at)).toBe("08:00");
  });

  it("reminds about today's first tablet if its usual time is ahead", () => {
    const list = desiredReminders(makeState(), DAY1(6));
    expect(list[0]).toEqual({ id: "2026-03-02#0", at: DAY1(8) });
  });

  it("reminds about the start day the evening before", () => {
    const list = desiredReminders(makeState(), at(2026, 3, 1, 20));
    expect(list.map((r) => r.id)).toEqual(["2026-03-02#0"]);
  });

  it("stops after day 25 and stays within 24 hours", () => {
    expect(desiredReminders(makeState(), at(2026, 3, 27, 9))).toEqual([]);
    const list = desiredReminders(makeState(), at(2026, 2, 20, 9));
    expect(list).toEqual([]);
  });
});

describe("diffReminders", () => {
  const now = DAY1(9);
  const a = { id: "2026-03-02#1", at: DAY1(10) };
  const b = { id: "2026-03-02#2", at: DAY1(12) };

  it("schedules only what is missing", () => {
    const diff = diffReminders([scheduledKey(a)], [a, b], now);
    expect(diff.mustRenew).toBe(false);
    expect(diff.toSchedule).toEqual([b]);
    expect(diff.next).toEqual([scheduledKey(a), scheduledKey(b)]);
  });

  it("renews when a future reminder is no longer wanted (taken early)", () => {
    const diff = diffReminders([scheduledKey(a), scheduledKey(b)], [b], now);
    expect(diff.mustRenew).toBe(true);
    expect(diff.toSchedule).toEqual([b]);
  });

  it("renews when a reminder's time moved", () => {
    const moved = { ...b, at: DAY1(12, 30) };
    expect(diffReminders([scheduledKey(b)], [moved], now).mustRenew).toBe(true);
  });

  it("ignores reminders that already fired", () => {
    const past = { id: "2026-03-02#0", at: DAY1(8) };
    const diff = diffReminders([scheduledKey(past)], [a], now);
    expect(diff.mustRenew).toBe(false);
    expect(diff.toSchedule).toEqual([a]);
  });

  it("is a no-op when in sync", () => {
    const diff = diffReminders([scheduledKey(a)], [a], now);
    expect(diff.toSchedule).toEqual([]);
    expect(diff.mustRenew).toBe(false);
  });

  it("keys fit the schema limit and parse back", () => {
    const key = scheduledKey({ id: "2026-12-31#23", at: 4102444800000 });
    expect(key.length).toBeLessThanOrEqual(32);
    expect(parseScheduledKey(key)).toEqual({ id: "2026-12-31#23", at: 4102444800000 });
    expect(parseScheduledKey("garbage")).toBeNull();
  });

  it("works end to end with an early tablet", () => {
    let state = recordFirstTablet(makeState(), DAY1(8), DAY1(8));
    const before = desiredReminders(state, DAY1(9));
    state = recordSlot(state, "taken", DAY1(9, 30), DAY1(9, 30));
    const after = desiredReminders(state, DAY1(9, 31));
    const diff = diffReminders(before.map(scheduledKey), after, DAY1(9, 31));
    expect(diff.mustRenew).toBe(true);
    expect(after.some((r) => r.id === "2026-03-02#1")).toBe(false);
  });
});
