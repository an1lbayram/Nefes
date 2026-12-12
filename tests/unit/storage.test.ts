import { describe, expect, it } from "vitest";
import { recordFirstTablet } from "@/lib/doses";
import { STORAGE_KEY } from "@/lib/schema";
import { clearState, exportState, importState, loadState, saveState, type StorageLike } from "@/lib/storage";
import { at, makeState } from "../helpers";

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe("storage", () => {
  it("round-trips a state", () => {
    const store = memory();
    expect(loadState(store)).toEqual({ status: "empty" });
    const state = recordFirstTablet(makeState(), at(2026, 3, 2, 8), at(2026, 3, 2, 8));
    saveState(store, state);
    expect(loadState(store)).toEqual({ status: "ok", state });
    clearState(store);
    expect(loadState(store)).toEqual({ status: "empty" });
  });

  it("reports corrupt data instead of crashing", () => {
    const store = memory();
    store.setItem(STORAGE_KEY, "{not json");
    expect(loadState(store).status).toBe("corrupt");
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));
    expect(loadState(store).status).toBe("corrupt");
  });

  it("refuses to save an invalid state", () => {
    const state = makeState({ packSize: 0 });
    expect(() => saveState(memory(), state)).toThrow();
  });

  it("refuses a plan above the schema limits", () => {
    const state = makeState();
    state.profile.plan = { kind: "personal", stages: [{ fromDay: 1, toDay: 30, intervalMinutes: 60, maxPerDay: 6 }] };
    expect(() => saveState(memory(), state)).toThrow();
  });

  it("exports and imports, wrapped or raw", () => {
    const state = makeState();
    const text = exportState(state);
    expect(JSON.parse(text).app).toBe("nefes");
    expect(importState(text)).toEqual(state);
    expect(importState(JSON.stringify(state))).toEqual(state);
    expect(() => importState("nope")).toThrow("okunamadı");
    expect(() => importState(JSON.stringify({ data: { hello: 1 } }))).toThrow("biçimde");
  });
});
