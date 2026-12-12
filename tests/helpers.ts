import { OFFICIAL_PLAN } from "@/lib/plan";
import { defaultSettings, SCHEMA_VERSION, type AppState } from "@/lib/schema";

export function makeState(overrides: Partial<AppState["profile"]> = {}): AppState {
  return {
    version: SCHEMA_VERSION,
    createdAt: 0,
    profile: {
      startDate: "2026-03-02",
      firstTabletTime: "08:00",
      cigarettesPerDay: 20,
      packSize: 20,
      packPrice: 100,
      quitDate: "2026-03-06",
      quitTime: "08:00",
      plan: OFFICIAL_PLAN,
      planConfirmed: true,
      planSource: "kt",
      ...overrides,
    },
    days: {},
    cravings: [],
    reasons: [],
    notes: [],
    settings: { ...defaultSettings },
  };
}

/** Local wall-clock instant. Month is 1-based. */
export function at(y: number, m: number, d: number, h = 0, min = 0): number {
  return new Date(y, m - 1, d, h, min).getTime();
}
