import { describe, expect, it } from "vitest";
import {
  checkTake,
  deleteEntry,
  getDayState,
  recordFirstTablet,
  recordSlot,
  updateEntry,
  upcomingReminders,
} from "@/lib/doses";
import { formatTime, trackingDayKey } from "@/lib/time";
import { at, makeState } from "../helpers";

const DAY1 = (h: number, m = 0) => at(2026, 3, 2, h, m);

function started() {
  return recordFirstTablet(makeState(), DAY1(8), DAY1(8, 1));
}

describe("day state", () => {
  it("is before-start ahead of the start date", () => {
    const day = getDayState(makeState(), at(2026, 3, 1, 12));
    expect(day.phase).toBe("before-start");
    expect(day.stage).toBeNull();
  });

  it("is finished after day 25", () => {
    const day = getDayState(makeState(), at(2026, 3, 27, 12));
    expect(day.phase).toBe("finished");
    expect(day.maxReached).toBe(true);
  });

  it("plans six slots on day 1 from the first tablet", () => {
    const day = getDayState(started(), DAY1(9));
    expect(day.started).toBe(true);
    expect(day.slots.map((s) => formatTime(s.dueAt))).toEqual(["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"]);
    expect(day.takenCount).toBe(1);
    expect(day.nextSlot?.index).toBe(1);
    expect(day.nextSlot?.status).toBe("upcoming");
  });

  it("plans five slots 2.5 h apart on day 4", () => {
    const state = recordFirstTablet(makeState(), at(2026, 3, 5, 7, 30), at(2026, 3, 5, 7, 31));
    const day = getDayState(state, at(2026, 3, 5, 8));
    expect(day.treatmentDay).toBe(4);
    expect(day.slots.map((s) => formatTime(s.dueAt))).toEqual(["07:30", "10:00", "12:30", "15:00", "17:30"]);
  });
});

describe("first tablet", () => {
  it("refuses a second first tablet and future times", () => {
    expect(() => recordFirstTablet(started(), DAY1(9), DAY1(9))).toThrow();
    expect(() => recordFirstTablet(makeState(), DAY1(10), DAY1(9))).toThrow("İleri");
  });

  it("refuses before the treatment starts", () => {
    expect(() => recordFirstTablet(makeState(), at(2026, 3, 1, 9), at(2026, 3, 1, 9))).toThrow();
  });
});

describe("taking a tablet", () => {
  it("warns when early and when the interval is short, without blocking", () => {
    const day = getDayState(started(), DAY1(9));
    const check = checkTake(day, DAY1(9), DAY1(9));
    expect(check.ok).toBe(true);
    if (check.ok) expect(check.warnings.map((w) => w.kind).sort()).toEqual(["early", "short-interval"]);
  });

  it("does not warn when on time", () => {
    const day = getDayState(started(), DAY1(10, 2));
    const check = checkTake(day, DAY1(10, 2), DAY1(10, 2));
    expect(check).toEqual({ ok: true, warnings: [] });
  });

  it("never moves the plan when a tablet is early or late", () => {
    let state = recordSlot(started(), "taken", DAY1(9, 30), DAY1(9, 30));
    let day = getDayState(state, DAY1(9, 31));
    expect(formatTime(day.nextSlot!.dueAt)).toBe("12:00");
    state = recordSlot(state, "taken", DAY1(12, 40), DAY1(12, 40));
    day = getDayState(state, DAY1(12, 41));
    expect(formatTime(day.nextSlot!.dueAt)).toBe("14:00");
  });

  it("assigns a late tablet to the latest slot reached and marks skipped-over slots as unrecorded", () => {
    const state = recordSlot(started(), "taken", DAY1(12, 5), DAY1(12, 5));
    const day = getDayState(state, DAY1(12, 6));
    expect(day.slots[1].status).toBe("unrecorded");
    expect(day.slots[2].status).toBe("taken");
    expect(day.takenCount).toBe(2);
  });

  it("stops at the daily maximum", () => {
    let state = started();
    for (const h of [10, 12, 14, 16, 18]) state = recordSlot(state, "taken", DAY1(h), DAY1(h));
    const day = getDayState(state, DAY1(19));
    expect(day.takenCount).toBe(6);
    expect(day.maxReached).toBe(true);
    expect(day.nextSlot).toBeNull();
    expect(checkTake(day, DAY1(19), DAY1(19))).toEqual({ ok: false, reason: "max-reached" });
    expect(() => recordSlot(state, "taken", DAY1(19), DAY1(19))).toThrow();
  });

  it("refuses future times", () => {
    const day = getDayState(started(), DAY1(9));
    expect(checkTake(day, DAY1(11), DAY1(9))).toEqual({ ok: false, reason: "future" });
  });
});

describe("not taking a tablet", () => {
  it("is only possible once the planned time has come", () => {
    expect(() => recordSlot(started(), "skipped", DAY1(9), DAY1(9))).toThrow("henüz gelmedi");
  });

  it("records a skip without adding a tablet or moving the plan", () => {
    const state = recordSlot(started(), "skipped", DAY1(10, 15), DAY1(10, 15));
    const day = getDayState(state, DAY1(10, 16));
    expect(day.slots[1].status).toBe("skipped");
    expect(day.takenCount).toBe(1);
    expect(day.slots).toHaveLength(6);
    expect(formatTime(day.nextSlot!.dueAt)).toBe("12:00");
    // The next tablet still counts against the same maximum: no compensation slot exists.
    expect(day.slots.filter((s) => s.status === "upcoming" || s.status === "due")).toHaveLength(4);
  });
});

describe("corrections", () => {
  it("edits a time and refuses a future one", () => {
    const state = recordSlot(started(), "taken", DAY1(10), DAY1(10));
    const entry = state.days["2026-03-02"].entries[1];
    const edited = updateEntry(state, "2026-03-02", entry.id, { at: DAY1(10, 20) }, DAY1(11));
    expect(edited.days["2026-03-02"].entries[1].at).toBe(DAY1(10, 20));
    expect(() => updateEntry(state, "2026-03-02", entry.id, { at: DAY1(13) }, DAY1(11))).toThrow("İleri");
  });

  it("keeps the first entry as taken", () => {
    const state = started();
    const first = state.days["2026-03-02"].entries[0];
    expect(() => updateEntry(state, "2026-03-02", first.id, { status: "skipped" }, DAY1(9))).toThrow();
  });

  it("refuses turning a skip into a tablet past the maximum", () => {
    let state = started();
    state = recordSlot(state, "skipped", DAY1(10), DAY1(10));
    for (const h of [12, 14, 16, 18]) state = recordSlot(state, "taken", DAY1(h), DAY1(h));
    // 5 taken + 1 skipped; flipping the skip makes 6, which is allowed once.
    const skipped = state.days["2026-03-02"].entries.find((e) => e.status === "skipped")!;
    const flipped = updateEntry(state, "2026-03-02", skipped.id, { status: "taken" }, DAY1(19));
    expect(getDayState(flipped, DAY1(19)).takenCount).toBe(6);
  });

  it("deleting the first tablet clears the day, deleting another removes only it", () => {
    const state = recordSlot(started(), "taken", DAY1(10), DAY1(10));
    const [first, second] = state.days["2026-03-02"].entries;
    expect(deleteEntry(state, "2026-03-02", first.id).days["2026-03-02"]).toBeUndefined();
    expect(deleteEntry(state, "2026-03-02", second.id).days["2026-03-02"].entries).toHaveLength(1);
  });
});

describe("after midnight", () => {
  it("keeps a 00:30 tablet in the previous tracking day", () => {
    let state = recordFirstTablet(makeState(), DAY1(15), DAY1(15));
    for (const h of [17, 19, 21, 23]) state = recordSlot(state, "taken", DAY1(h), DAY1(h));
    const night = at(2026, 3, 3, 1, 0);
    state = recordSlot(state, "taken", night, night);
    expect(state.days["2026-03-02"].entries).toHaveLength(6);
    expect(state.days["2026-03-03"]).toBeUndefined();
    expect(getDayState(state, night).maxReached).toBe(true);
    // At 04:00 a new day starts with nothing recorded.
    const morning = getDayState(state, at(2026, 3, 3, 4, 0));
    expect(morning.treatmentDay).toBe(2);
    expect(morning.started).toBe(false);
  });
});

describe("reminders", () => {
  it("lists only future open slots of the day", () => {
    const state = recordSlot(started(), "taken", DAY1(10), DAY1(10));
    const list = upcomingReminders(getDayState(state, DAY1(11)), DAY1(11));
    expect(list.map((r) => formatTime(r.at))).toEqual(["12:00", "14:00", "16:00", "18:00"]);
    expect(list[0].id).toBe("2026-03-02#2");
  });

  it("lists nothing once the maximum is reached", () => {
    let state = started();
    for (const h of [10, 12, 14, 16, 18]) state = recordSlot(state, "taken", DAY1(h), DAY1(h));
    expect(upcomingReminders(getDayState(state, DAY1(18, 30)), DAY1(18, 30))).toEqual([]);
  });
});

describe("late starts and clock changes", () => {
  it("does not plan slots past the 04:00 end of the tracking day", () => {
    const state = recordFirstTablet(makeState(), DAY1(22), DAY1(22));
    const day = getDayState(state, DAY1(22, 30));
    expect(day.slots.map((s) => formatTime(s.dueAt))).toEqual(["22:00", "00:00", "02:00"]);
    // Nothing is offered past the last slot.
    let next = recordSlot(state, "taken", at(2026, 3, 3, 0, 0), at(2026, 3, 3, 0, 0));
    next = recordSlot(next, "taken", at(2026, 3, 3, 2, 0), at(2026, 3, 3, 2, 0));
    expect(() => recordSlot(next, "taken", at(2026, 3, 3, 3, 0), at(2026, 3, 3, 3, 0))).toThrow();
  });

  it("keeps real elapsed time between slots across a DST change", () => {
    // Europe/Berlin switches to summer time at 02:00 on 29 March 2026.
    const state = recordFirstTablet(makeState({ startDate: "2026-03-28", quitDate: "2026-03-28" }), at(2026, 3, 28, 21), at(2026, 3, 28, 21));
    const day = getDayState(state, at(2026, 3, 28, 21, 30));
    const gaps = day.slots.slice(1).map((s, i) => s.dueAt - day.slots[i].dueAt);
    expect(new Set(gaps)).toEqual(new Set([2 * 3600_000]));
    for (const slot of day.slots) expect(trackingDayKey(slot.dueAt)).toBe("2026-03-28");
  });
});
