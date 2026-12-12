"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  allows,
  CONSENT_KEY,
  createConsent,
  parseConsent,
  serializeConsent,
  type Consent,
  type ConsentCategory,
} from "@/lib/consent";

const listeners = new Set<() => void>();
let cache: { raw: string | null; consent: Consent | null } | null = null;
let panelOpen = false;
/** Used only when the browser refuses storage (some private modes): the choice then lasts for this visit. */
let fallbackRaw: string | null = null;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY) ?? fallbackRaw;
  } catch {
    return fallbackRaw;
  }
}

function read(): Consent | null {
  const raw = readRaw();
  if (cache && cache.raw === raw) return cache.consent;
  const consent = parseConsent(raw, new Date());
  cache = { raw, consent };
  return consent;
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === CONSENT_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Checked by the analytics scripts on every event, so a withdrawn choice stops sending at once. */
export function isAllowed(category: ConsentCategory): boolean {
  if (typeof window === "undefined") return false;
  return allows(read(), category);
}

export function saveConsent(choices: Record<ConsentCategory, boolean>) {
  const raw = serializeConsent(createConsent(choices, new Date()));
  try {
    window.localStorage.setItem(CONSENT_KEY, raw);
  } catch {
    fallbackRaw = raw;
  }
  emit();
}

export function openConsentPreferences() {
  panelOpen = true;
  emit();
}

export function closeConsentPreferences() {
  panelOpen = false;
  emit();
}

const LOADING = "loading" as const;

export function useConsent() {
  const consent = useSyncExternalStore<Consent | null | typeof LOADING>(subscribe, read, () => LOADING);
  const open = useSyncExternalStore(
    subscribe,
    () => panelOpen,
    () => false,
  );
  const save = useCallback((choices: Record<ConsentCategory, boolean>) => saveConsent(choices), []);
  return {
    loading: consent === LOADING,
    consent: consent === LOADING ? null : consent,
    panelOpen: open,
    save,
  };
}
