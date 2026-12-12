import { describe, expect, it } from "vitest";
import {
  addDays,
  daysBetween,
  instantInTrackingDay,
  isDateKey,
  localInstant,
  splitDuration,
  trackingDayKey,
  treatmentDayAt,
} from "@/lib/time";
import { at } from "../helpers";

describe("tracking day", () => {
  it("counts 00:00-03:59 as the previous day", () => {
    expect(trackingDayKey(at(2026, 3, 5, 0, 30))).toBe("2026-03-04");
    expect(trackingDayKey(at(2026, 3, 5, 3, 59))).toBe("2026-03-04");
    expect(trackingDayKey(at(2026, 3, 5, 4, 0))).toBe("2026-03-05");
    expect(trackingDayKey(at(2026, 3, 5, 23, 59))).toBe("2026-03-05");
  });

  it("handles month and year boundaries", () => {
    expect(trackingDayKey(at(2027, 1, 1, 1, 0))).toBe("2026-12-31");
    expect(trackingDayKey(at(2026, 3, 1, 2, 0))).toBe("2026-02-28");
  });

  it("maps times before 04:00 to the night after the date", () => {
    const t = instantInTrackingDay("2026-03-04", "01:15");
    expect(new Date(t).getDate()).toBe(5);
    expect(trackingDayKey(t)).toBe("2026-03-04");
    expect(new Date(instantInTrackingDay("2026-03-04", "09:00")).getDate()).toBe(4);
  });
});

describe("treatment day", () => {
  it("is 0 before the start and 1 on the start day", () => {
    expect(treatmentDayAt("2026-03-02", at(2026, 3, 1, 12))).toBe(0);
    expect(treatmentDayAt("2026-03-02", at(2026, 3, 2, 8))).toBe(1);
    expect(treatmentDayAt("2026-03-02", at(2026, 3, 3, 2))).toBe(1); // after midnight, before cutoff
    expect(treatmentDayAt("2026-03-02", at(2026, 3, 26, 9))).toBe(25);
    expect(treatmentDayAt("2026-03-02", at(2026, 3, 27, 9))).toBe(26);
  });

  it("is not affected by a daylight-saving change (Europe/Berlin, 29 Mar 2026)", () => {
    // Whatever the TZ, whole-day arithmetic must stay exact.
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
    expect(daysBetween("2026-10-24", "2026-10-26")).toBe(2);
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
    expect(treatmentDayAt("2026-03-28", localInstant("2026-03-30", "09:00"))).toBe(3);
  });
});

describe("helpers", () => {
  it("validates date keys", () => {
    expect(isDateKey("2026-02-29")).toBe(false);
    expect(isDateKey("2028-02-29")).toBe(true);
    expect(isDateKey("2026-13-01")).toBe(false);
    expect(isDateKey("26-1-1")).toBe(false);
  });

  it("splits durations", () => {
    expect(splitDuration(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000)).toMatchObject({ days: 2, hours: 3, minutes: 4, seconds: 5 });
    expect(splitDuration(-5000)).toMatchObject({ days: 0, seconds: 0 });
  });
});
