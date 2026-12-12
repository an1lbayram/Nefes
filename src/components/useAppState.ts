"use client";

import { useCallback, useSyncExternalStore } from "react";
import { STORAGE_KEY, type AppState } from "@/lib/schema";
import { clearState, loadState, saveState, type LoadResult } from "@/lib/storage";

const listeners = new Set<() => void>();
let cache: { raw: string | null; result: LoadResult } | null = null;

function read(): LoadResult {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (cache && cache.raw === raw) return cache.result;
  const result = loadState(window.localStorage);
  cache = { raw, result };
  return result;
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const LOADING: LoadResult & { status: "loading" } = { status: "loading" } as never;
export type StoreResult = LoadResult | { status: "loading" };

export function useAppState() {
  const result = useSyncExternalStore<StoreResult>(subscribe, read, () => LOADING);

  const update = useCallback((next: AppState | ((prev: AppState) => AppState)) => {
    const current = read();
    if (current.status !== "ok" && typeof next === "function") throw new Error("Kayıtlı veri yok.");
    const value = typeof next === "function" ? next((current as { state: AppState }).state) : next;
    saveState(window.localStorage, value);
    emit();
  }, []);

  const reset = useCallback(() => {
    clearState(window.localStorage);
    emit();
  }, []);

  return { result, update, reset };
}
