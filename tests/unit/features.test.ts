import { describe, expect, it } from "vitest";
import { addCraving, cravingInsights, formatHourWindow, recentCravings, removeCraving } from "@/lib/cravings";
import { DoseError, doseErrorText, recordFirstTablet } from "@/lib/doses";
import { alternatesFor, href, localeOfPath, switchPath } from "@/lib/i18n";
import { formatInterval, validatePersonalPlan } from "@/lib/plan";
import { formatMoney } from "@/lib/savings";
import { MAX_CRAVINGS, parseAppState, SCHEMA_VERSION } from "@/lib/schema";
import { shareCardFileName, shareCardText } from "@/lib/share-card";
import { exportState, ImportError, importErrorText, importState } from "@/lib/storage";
import { DAY, formatTime, HOUR, MINUTE } from "@/lib/time";
import { notificationPayload, testPayload } from "@/server/reminders";
import { at, makeState } from "../helpers";

describe("craving log", () => {
  it("adds entries in time order, clamps intensity and removes by id", () => {
    let state = makeState();
    const late = addCraving(state, { at: at(2026, 3, 7, 15), intensity: 9, trigger: "coffee" });
    state = late.state;
    const early = addCraving(state, { at: at(2026, 3, 7, 9), intensity: 0, trigger: "stress" });
    state = early.state;
    expect(state.cravings.map((c) => c.trigger)).toEqual(["stress", "coffee"]);
    expect(late.entry.intensity).toBe(5);
    expect(early.entry.intensity).toBe(1);
    expect(parseAppState(state)).not.toBeNull();
    state = removeCraving(state, late.entry.id);
    expect(state.cravings.map((c) => c.id)).toEqual([early.entry.id]);
  });

  it("falls back to 'other' for an unknown trigger and keeps at most the cap", () => {
    // @ts-expect-error: an unknown trigger from an old or edited backup
    const { entry } = addCraving(makeState(), { at: 1, intensity: 3, trigger: "nope" });
    expect(entry.trigger).toBe("other");
    let state = makeState();
    state = { ...state, cravings: Array.from({ length: MAX_CRAVINGS }, (_, i) => ({ id: `c${i}`, at: i + 1, intensity: 2, trigger: "meal" as const })) };
    state = addCraving(state, { at: MAX_CRAVINGS + 10, intensity: 4, trigger: "work" }).state;
    expect(state.cravings).toHaveLength(MAX_CRAVINGS);
    expect(state.cravings[0].id).toBe("c1");
    expect(state.cravings.at(-1)?.trigger).toBe("work");
  });

  it("finds the hardest hours and the most common triggers", () => {
    const now = at(2026, 3, 20, 12);
    let state = makeState();
    const add = (time: number, trigger: "coffee" | "stress" | "meal", intensity = 3) =>
      (state = addCraving(state, { at: time, intensity, trigger }).state);
    add(at(2026, 3, 19, 22), "stress", 5);
    add(at(2026, 3, 19, 23), "stress", 4);
    add(at(2026, 3, 20, 0, 30), "coffee", 3);
    add(at(2026, 3, 18, 9), "meal", 2);
    add(at(2026, 3, 1, 9), "coffee", 1);
    const insights = cravingInsights(state.cravings, now);
    expect(insights.total).toBe(5);
    expect(insights.lastWeek).toBe(4);
    expect(insights.averageIntensity).toBe(3);
    // 22:00–01:00 wraps past midnight.
    expect(insights.hardestWindow).toEqual({ startHour: 22, count: 3 });
    expect(formatHourWindow(22)).toBe("22:00–01:00");
    expect(insights.triggers).toEqual([
      { trigger: "coffee", count: 2 },
      { trigger: "stress", count: 2 },
      { trigger: "meal", count: 1 },
    ]);
    expect(recentCravings(state.cravings, now).map((c) => c.at)).toEqual([
      at(2026, 3, 20, 0, 30),
      at(2026, 3, 19, 23),
      at(2026, 3, 19, 22),
    ]);
  });

  it("reports nothing for an empty log", () => {
    const insights = cravingInsights([], Date.now());
    expect(insights).toMatchObject({ total: 0, averageIntensity: null, hardestWindow: null, triggers: [] });
  });
});

describe("schema migration", () => {
  const v1 = () => {
    const { cravings: _c, reasons: _r, notes: _n, ...rest } = recordFirstTablet(makeState(), at(2026, 3, 2, 8), at(2026, 3, 2, 8));
    void [_c, _r, _n];
    return { ...rest, version: 1 };
  };

  it("moves version 1 data to the current version with an empty log", () => {
    const migrated = parseAppState(v1());
    expect(migrated?.version).toBe(SCHEMA_VERSION);
    expect(migrated?.cravings).toEqual([]);
    expect(migrated?.reasons).toEqual([]);
    expect(migrated?.notes).toEqual([]);
    expect(Object.keys(migrated?.days ?? {})).toEqual(["2026-03-02"]);
  });

  it("imports old backups and exports the log in new ones", () => {
    const old = JSON.stringify({ app: "nefes", exportedAt: "2026-03-02T10:00:00Z", data: v1() });
    expect(importState(old).cravings).toEqual([]);
    const withLog = addCraving(makeState(), { at: at(2026, 3, 7, 9), intensity: 4, trigger: "alcohol" }).state;
    const back = importState(exportState(withLog));
    expect(back.cravings).toEqual(withLog.cravings);
  });

  it("rejects a craving with bad values", () => {
    const state = makeState();
    expect(parseAppState({ ...state, cravings: [{ id: "x", at: 1, intensity: 6, trigger: "coffee" }] })).toBeNull();
    expect(parseAppState({ ...state, cravings: [{ id: "x", at: 1, intensity: 3, trigger: "nope" }] })).toBeNull();
  });

  it("gives import errors in both languages", () => {
    expect(() => importState("{")).toThrow(ImportError);
    try {
      importState("{}");
    } catch (e) {
      expect(importErrorText(e, "tr")).toBe("Dosyadaki veri beklenen biçimde değil.");
      expect(importErrorText(e, "en")).toBe("The data in the file is not in the expected format.");
    }
  });
});

describe("share card", () => {
  it("shows the time, the latest milestone and, only if asked, the money", () => {
    const card = shareCardText({ elapsedMs: 12 * DAY + HOUR, locale: "tr", siteHost: "nefes.example" });
    expect(card).toMatchObject({ figure: "12", caption: "gündür sigarasızım", milestone: "Kilometre taşı: 1 hafta", money: null });
    expect(card.footer).toBe("Nefes · nefes.example");
    const en = shareCardText({ elapsedMs: 12 * DAY, locale: "en", siteHost: "nefes.example", moneyKept: 1234.5 });
    expect(en).toMatchObject({ caption: "days smoke-free", milestone: "Milestone: 1 week" });
    expect(en.money).toMatch(/^₺1,23\d kept$/);
  });

  it("uses hours and minutes before the first day", () => {
    expect(shareCardText({ elapsedMs: 5 * HOUR, locale: "en", siteHost: "x" })).toMatchObject({ figure: "5", caption: "hours smoke-free" });
    expect(shareCardText({ elapsedMs: 1 * MINUTE, locale: "en", siteHost: "x" })).toMatchObject({ caption: "minute smoke-free", milestone: null });
    expect(shareCardText({ elapsedMs: 3 * HOUR, locale: "tr", siteHost: "x" }).caption).toBe("saattir sigarasızım");
  });

  it("never puts health or medicine details on the card", () => {
    for (const elapsedMs of [10 * MINUTE, 2 * HOUR, 3 * DAY, 40 * DAY, 400 * DAY]) {
      for (const locale of ["tr", "en"] as const) {
        const card = shareCardText({ elapsedMs, locale, siteHost: "x", moneyKept: 500 });
        const text = Object.values(card).join(" ").toLowerCase();
        expect(text).not.toMatch(/nikitabs|tablet|doz|dose|ilaç|medicine|nabız|pulse|akciğer|lung|kalp|heart/);
      }
    }
  });

  it("names the file by days", () => {
    expect(shareCardFileName(30 * DAY, "tr")).toBe("nefes-30-gun.png");
    expect(shareCardFileName(30 * DAY, "en")).toBe("nefes-30-days.png");
  });
});

describe("languages", () => {
  it("maps every page between Turkish and English paths", () => {
    expect(href("crisis", "en")).toBe("/en/crisis");
    expect(href("progress", "tr", "zor-anlar")).toBe("/panel/ilerleme#zor-anlar");
    expect(alternatesFor("settings")).toEqual({ tr: "/panel/ayarlar", en: "/en/panel/settings" });
    expect(switchPath("/kriz", "en")).toBe("/en/crisis");
    expect(switchPath("/en/panel/progress/", "tr")).toBe("/panel/ilerleme");
    expect(switchPath("/en", "tr")).toBe("/");
    expect(switchPath("/olmayan", "en")).toBe("/en");
    expect(localeOfPath("/english")).toBe("tr");
    expect(localeOfPath("/en/guide")).toBe("en");
  });

  it("formats times, money and intervals for each language", () => {
    const t = at(2026, 3, 2, 14, 5);
    expect(formatTime(t, "tr")).toBe("14:05");
    expect(formatTime(t, "en")).toBe("14:05");
    expect(formatMoney(1500, false, "en")).toBe("₺1,500");
    expect(formatInterval(150, "en")).toBe("2.5 hours");
    expect(formatInterval(60, "en")).toBe("1 hour");
    expect(formatInterval(150)).toBe("2,5 saat");
  });

  it("explains plan problems in English", () => {
    const issues = validatePersonalPlan([{ fromDay: 1, toDay: 25, intervalMinutes: 60, maxPerDay: 6 }], "en");
    expect(issues[0].message).toMatch(/shortest interval in the leaflet for day 1 is 2 hours; a shorter interval cannot be entered/);
    expect(validatePersonalPlan([], "en")[0].message).toBe("Add at least one stage.");
  });

  it("keeps dose errors Turkish by default and gives English on request", () => {
    const error = new DoseError("max-reached");
    expect(error.message).toMatch(/[ğüşıöç]/i);
    expect(doseErrorText(error, "tr")).toBe(error.message);
    expect(doseErrorText(error, "en")).not.toBe(error.message);
    expect(doseErrorText(new Error("x"), "en")).toBe("Something went wrong.");
  });

  it("sends notifications in the chosen language with neutral text", () => {
    const tr = notificationPayload("r1", 1, "tr");
    const en = notificationPayload("r1", 1, "en");
    expect(tr.url).toBe("/panel");
    expect(en.url).toBe("/en/panel");
    expect(en.body).toBe("It's time to check in. Would you like to look at today's plan?");
    expect(notificationPayload("r1", 1).body).toBe(tr.body);
    for (const p of [tr, en, testPayload("en"), testPayload("tr")]) {
      expect(`${p.title} ${p.body}`.toLowerCase()).not.toMatch(/nikitabs|tablet|sigara|smok|dose|doz/);
    }
    expect(testPayload("en").url).toBe("/en/panel/settings");
  });
});
