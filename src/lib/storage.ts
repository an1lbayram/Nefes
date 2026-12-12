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

const IMPORT_ERRORS = {
  unreadable: {
    tr: "Dosya okunamadı. Nefes'ten dışa aktarılmış bir JSON dosyası seç.",
    en: "The file could not be read. Choose a JSON file exported from Nefes.",
  },
  invalid: { tr: "Dosyadaki veri beklenen biçimde değil.", en: "The data in the file is not in the expected format." },
} as const;

/** An import error whose message is Turkish; importErrorText() gives either language. */
export class ImportError extends Error {
  readonly code: keyof typeof IMPORT_ERRORS;
  constructor(code: keyof typeof IMPORT_ERRORS) {
    super(IMPORT_ERRORS[code].tr);
    this.code = code;
    this.name = "ImportError";
  }
}

export function importErrorText(error: unknown, locale: "tr" | "en"): string {
  if (error instanceof ImportError) return IMPORT_ERRORS[error.code][locale];
  return locale === "en" ? "The file could not be loaded." : "Dosya yüklenemedi.";
}

/** Reads a backup file. Backups from schema version 1 are migrated on the way in. */
export function importState(text: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ImportError("unreadable");
  }
  const candidate =
    parsed && typeof parsed === "object" && "data" in parsed ? (parsed as { data: unknown }).data : parsed;
  const state = parseAppState(candidate);
  if (!state) throw new ImportError("invalid");
  return state;
}
