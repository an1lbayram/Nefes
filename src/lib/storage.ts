import { parseAppState, STORAGE_KEY, type AppState } from "./schema";

/** Anything with the Web Storage interface; injectable for tests. */
export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type LoadResult = { status: "empty" } | { status: "ok"; state: AppState } | { status: "corrupt" };

export function loadState(storage: StorageLike): LoadResult {
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { status: "corrupt" };
  }
  if (raw === null) return { status: "empty" };
  try {
    const state = parseAppState(JSON.parse(raw));
    return state ? { status: "ok", state } : { status: "corrupt" };
  } catch {
    return { status: "corrupt" };
  }
}

export function saveState(storage: StorageLike, state: AppState): void {
  const valid = parseAppState(state);
  if (!valid) throw new Error("Kaydedilecek veri geçersiz.");
  storage.setItem(STORAGE_KEY, JSON.stringify(valid));
}

export function clearState(storage: StorageLike): void {
  storage.removeItem(STORAGE_KEY);
}

export function exportState(state: AppState): string {
  return JSON.stringify({ app: "nefes", exportedAt: new Date().toISOString(), data: state }, null, 2);
}

export function importState(text: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Dosya okunamadı. Nefes'ten dışa aktarılmış bir JSON dosyası seç.");
  }
  const candidate =
    parsed && typeof parsed === "object" && "data" in parsed ? (parsed as { data: unknown }).data : parsed;
  const state = parseAppState(candidate);
  if (!state) throw new Error("Dosyadaki veri beklenen biçimde değil.");
  return state;
}
