"use client";

import { useEffect, useRef, useState } from "react";
import { diffReminders, desiredReminders } from "@/lib/reminder-plan";
import type { AppState } from "@/lib/schema";
import { getSubscription, pushSupport, renewSubscription, scheduleReminders } from "@/lib/push-client";
import { useLocale } from "./LocaleProvider";

export type SyncState = { kind: "idle" } | { kind: "ok"; queued: number } | { kind: "error"; message: string };

/**
 * Keeps the server-side queue in line with the plan whenever the state
 * changes or the page comes back into view.
 */
export function useReminderSync(state: AppState | null, update: (fn: (prev: AppState) => AppState) => void): SyncState {
  const [sync, setSync] = useState<SyncState>({ kind: "idle" });
  const locale = useLocale();
  const running = useRef(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const wake = () => {
      if (document.visibilityState === "visible") setTick((t) => t + 1);
    };
    document.addEventListener("visibilitychange", wake);
    const timer = window.setInterval(() => setTick((t) => t + 1), 10 * 60_000);
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!state?.settings.notifications) return;
    if (pushSupport().supported !== true || Notification.permission !== "granted") return;
    if (running.current) return;
    const now = Date.now();
    const desired = desiredReminders(state, now);
    const diff = diffReminders(state.settings.scheduled, desired, now);
    const unchanged =
      !diff.mustRenew &&
      diff.toSchedule.length === 0 &&
      diff.next.length === state.settings.scheduled.length &&
      diff.next.every((k, i) => k === state.settings.scheduled[i]);
    if (unchanged) return;

    running.current = true;
    (async () => {
      try {
        let subscription = await getSubscription();
        if (diff.mustRenew || !subscription) subscription = await renewSubscription();
        if (!subscription) throw new Error("Bildirim aboneliği kurulamadı.");
        await scheduleReminders(subscription, diff.toSchedule, locale);
        update((prev) => ({ ...prev, settings: { ...prev.settings, scheduled: diff.next } }));
        setSync({ kind: "ok", queued: diff.next.length });
      } catch {
        setSync({
          kind: "error",
          message:
            locale === "en"
              ? "Reminders couldn't reach the server. Check your connection; it will try again when you open the page."
              : "Hatırlatmalar sunucuya iletilemedi. Bağlantını kontrol et; sayfayı tekrar açtığında yeniden denenir.",
        });
      } finally {
        running.current = false;
      }
    })();
  }, [state, update, tick, locale]);

  return sync;
}
