import { describe, expect, it } from "vitest";
import { buildIcs, icsFileName, plannedTablets } from "@/lib/calendar";
import { addCraving } from "@/lib/cravings";
import { recordFirstTablet, recordSlot } from "@/lib/doses";
import { addNote, addReason, moveReason, removeNote, removeReason } from "@/lib/reasons";
import { MAX_NOTES, MAX_REASONS, parseAppState, SCHEMA_VERSION } from "@/lib/schema";
import { exportState, importState } from "@/lib/storage";
import { HOUR, MINUTE } from "@/lib/time";
import { visitSummary } from "@/lib/visit-summary";
import { at, makeState } from "../helpers";

describe("reasons for quitting", () => {
  it("adds, trims, refuses empty, long, duplicate and extra reasons", () => {
    let state = makeState();
    const first = addReason(state, "  Kızım   için ");
    expect(first.ok && first.state.reasons).toEqual(["Kızım için"]);
    state = first.ok ? first.state : state;
    expect(addReason(state, "   ")).toEqual({ ok: false, reason: "empty" });
    expect(addReason(state, "x".repeat(121))).toEqual({ ok: false, reason: "too-long" });
    expect(addReason(state, "KIZIM İÇİN")).toEqual({ ok: false, reason: "duplicate" });
    for (let i = 1; i < MAX_REASONS; i++) {
      const r = addReason(state, `neden ${i}`);
      if (r.ok) state = r.state;
    }
    expect(state.reasons).toHaveLength(MAX_REASONS);
    expect(addReason(state, "bir tane daha")).toEqual({ ok: false, reason: "full" });
    expect(parseAppState(state)).not.toBeNull();
  });

  it("moves and removes reasons", () => {
    let state = { ...makeState(), reasons: ["a", "b", "c"] };
    state = moveReason(state, 2, -1);
    expect(state.reasons).toEqual(["a", "c", "b"]);
    expect(moveReason(state, 0, -1).reasons).toEqual(["a", "c", "b"]);
    expect(moveReason(state, 2, 1).reasons).toEqual(["a", "c", "b"]);
    state = removeReason(state, 0);
    expect(state.reasons).toEqual(["c", "b"]);
  });
});

describe("notes for the doctor or pharmacist", () => {
  it("keeps notes in time order, refuses empty ones and keeps at most the cap", () => {
    let state = makeState();
    const late = addNote(state, "Mide bulantısı oldu", at(2026, 3, 4, 20));
    state = late.ok ? late.state : state;
    const early = addNote(state, " Uykuya dalmakta zorlandım ", at(2026, 3, 3, 23));
    state = early.ok ? early.state : state;
    expect(state.notes.map((n) => n.text)).toEqual(["Uykuya dalmakta zorlandım", "Mide bulantısı oldu"]);
    expect(addNote(state, " ", 1)).toEqual({ ok: false, reason: "empty" });
    expect(addNote(state, "x".repeat(301), 1)).toEqual({ ok: false, reason: "too-long" });
    if (late.ok) state = removeNote(state, late.note.id);
    expect(state.notes).toHaveLength(1);
    for (let i = 0; i < MAX_NOTES + 3; i++) {
      const r = addNote(state, `not ${i}`, at(2026, 3, 5, 9) + i * MINUTE);
      if (r.ok) state = r.state;
    }
    expect(state.notes).toHaveLength(MAX_NOTES);
    expect(state.notes.at(-1)?.text).toBe(`not ${MAX_NOTES + 2}`);
  });

  it("migrates version 2 data and round-trips reasons and notes through a backup", () => {
    const { reasons: _r, notes: _n, ...v2 } = { ...makeState(), version: 2 };
    void [_r, _n];
    const migrated = parseAppState(v2);
    expect(migrated?.version).toBe(SCHEMA_VERSION);
    expect(migrated?.reasons).toEqual([]);
    expect(migrated?.notes).toEqual([]);
    let state = { ...makeState(), reasons: ["Sağlığım"] };
    const noted = addNote(state, "Ağız kuruluğu", at(2026, 3, 3, 12));
    state = noted.ok ? noted.state : state;
    const back = importState(exportState(state));
    expect(back.reasons).toEqual(["Sağlığım"]);
    expect(back.notes.map((n) => n.text)).toEqual(["Ağız kuruluğu"]);
  });

  it("rejects bad reasons and notes in saved data", () => {
    const state = makeState();
    expect(parseAppState({ ...state, reasons: [""] })).toBeNull();
    expect(parseAppState({ ...state, reasons: Array(MAX_REASONS + 1).fill("a") })).toBeNull();
    expect(parseAppState({ ...state, notes: [{ id: "n", at: 1, text: "" }] })).toBeNull();
  });
});

describe("planned tablet times for the calendar", () => {
  it("lists every remaining plan time from the usual first-tablet time", () => {
    const state = makeState();
    const list = plannedTablets(state, at(2026, 3, 1, 12));
    // Official plan: 3×6 + 9×5 + 4×4 + 4×3 + 5×2 tablets over 25 days.
    expect(list).toHaveLength(18 + 45 + 16 + 12 + 10);
    expect(list[0]).toMatchObject({ dayKey: "2026-03-02", treatmentDay: 1, index: 1, perDay: 6, at: at(2026, 3, 2, 8) });
    expect(list[1].at - list[0].at).toBe(2 * HOUR);
    expect(list.at(-1)).toMatchObject({ dayKey: "2026-03-26", treatmentDay: 25, index: 2, perDay: 2, at: at(2026, 3, 26, 14) });
    const perDay = new Map<string, number>();
    for (const t of list) perDay.set(t.dayKey, (perDay.get(t.dayKey) ?? 0) + 1);
    expect(perDay.get("2026-03-02")).toBe(6);
    expect(perDay.get("2026-03-20")).toBe(3);
  });

  it("starts from today's real first tablet and drops times already past", () => {
    let state = makeState();
    state = recordFirstTablet(state, at(2026, 3, 4, 9, 30), at(2026, 3, 4, 9, 30));
    state = recordSlot(state, "taken", at(2026, 3, 4, 12), at(2026, 3, 4, 12));
    const list = plannedTablets(state, at(2026, 3, 4, 13));
    const today = list.filter((t) => t.dayKey === "2026-03-04");
    // Day 3: every 2 hours from 09:30, six at most, 13:30 onwards still ahead.
    expect(today.map((t) => t.index)).toEqual([3, 4, 5, 6]);
    expect(today[0].at).toBe(at(2026, 3, 4, 13, 30));
    expect(list.find((t) => t.dayKey === "2026-03-05")?.at).toBe(at(2026, 3, 5, 8));
  });

  it("never goes past the tracking day or the end of treatment", () => {
    const late = makeState({ firstTabletTime: "20:00" });
    const day1 = plannedTablets(late, at(2026, 3, 1, 12)).filter((t) => t.dayKey === "2026-03-02");
    // 20:00, 22:00, 00:00, 02:00; 04:00 belongs to the next tracking day.
    expect(day1).toHaveLength(4);
    expect(plannedTablets(makeState(), at(2026, 3, 27, 12))).toEqual([]);
  });

  it("writes a valid calendar file with alerts, escaped text and folded lines", () => {
    const state = makeState();
    const now = at(2026, 3, 1, 12);
    const tablets = plannedTablets(state, now).slice(0, 2);
    const ics = buildIcs(tablets, "tr", now);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(2);
    expect(ics).toContain(`DTSTART:${new Date(at(2026, 3, 2, 8)).toISOString().replace(/[-:]/g, "").replace(".000", "")}`);
    expect(ics).toContain("SUMMARY:Nefes: tablet saati (1. gün\\, 1/6)");
    expect(ics).toContain("UID:nefes-2026-03-02-1@nefes-takip");
    const later = buildIcs(tablets, "tr", now + HOUR);
    const seq = (text: string) => Number(/SEQUENCE:(\d+)/.exec(text)?.[1]);
    expect(seq(later)).toBeGreaterThan(seq(ics));
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    const unfolded = ics.replace(/\r\n /g, "");
    expect(unfolded).toContain("hekimine ya da eczacına danış.");
    expect(buildIcs(tablets, "en", now)).toContain("SUMMARY:Nefes: tablet time (day 1\\, 1/6)");
    expect(icsFileName("tr")).toBe("nefes-tablet-saatleri.ics");
    expect(icsFileName("en")).toBe("nefes-tablet-times.ics");
  });
});

describe("visit summary", () => {
  it("covers the treatment from its start to today with totals, cravings and notes", () => {
    let state = makeState();
    state = recordFirstTablet(state, at(2026, 3, 2, 8), at(2026, 3, 2, 8));
    state = recordSlot(state, "taken", at(2026, 3, 2, 10, 5), at(2026, 3, 2, 10, 5));
    state = recordSlot(state, "skipped", at(2026, 3, 2, 12, 10), at(2026, 3, 2, 12, 10));
    state = recordFirstTablet(state, at(2026, 3, 3, 8, 15), at(2026, 3, 3, 8, 15));
    state = addCraving(state, { at: at(2026, 3, 3, 21), intensity: 4, trigger: "stress" }).state;
    state = addCraving(state, { at: at(2026, 3, 3, 22), intensity: 2, trigger: "stress" }).state;
    const noted = addNote(state, "Baş ağrısı", at(2026, 3, 3, 9));
    state = noted.ok ? noted.state : state;

    const summary = visitSummary(state, at(2026, 3, 4, 12));
    expect(summary.from).toBe("2026-03-02");
    expect(summary.to).toBe("2026-03-04");
    expect(summary.treatmentDay).toBe(3);
    expect(summary.days.map((d) => [d.dayKey, d.taken, d.skipped, d.max])).toEqual([
      ["2026-03-02", 2, 1, 6],
      ["2026-03-03", 1, 0, 6],
      ["2026-03-04", 0, 0, 6],
    ]);
    expect(summary.days[0].takenAt).toEqual([at(2026, 3, 2, 8), at(2026, 3, 2, 10, 5)]);
    expect([summary.taken, summary.skipped, summary.daysWithTablets]).toEqual([3, 1, 2]);
    expect(summary.cravings.total).toBe(2);
    expect(summary.cravings.averageIntensity).toBe(3);
    expect(summary.cravings.triggers[0]).toEqual({ trigger: "stress", count: 2 });
    expect(summary.notes.map((n) => n.text)).toEqual(["Baş ağrısı"]);
    expect(summary.quitAt).toBe(at(2026, 3, 6, 8));
  });

  it("stops at the end of treatment and is empty before the start", () => {
    const after = visitSummary(makeState(), at(2026, 4, 20, 12));
    expect(after.to).toBe("2026-03-26");
    expect(after.days).toHaveLength(25);
    const before = visitSummary(makeState(), at(2026, 2, 20, 12));
    expect(before.days).toEqual([]);
    expect(before.treatmentDay).toBeLessThan(1);
  });
});

describe("summary route", () => {
  it("has a path in both languages and is kept out of search", async () => {
    const { href, switchPath } = await import("@/lib/i18n");
    const { PRIVATE_ROUTES } = await import("@/lib/site");
    expect(href("summary", "tr")).toBe("/panel/ozet");
    expect(href("summary", "en")).toBe("/en/panel/summary");
    expect(switchPath("/panel/ozet", "en")).toBe("/en/panel/summary");
    expect(switchPath("/en/panel/summary", "tr")).toBe("/panel/ozet");
    expect(PRIVATE_ROUTES).toContain("summary");
  });
});
