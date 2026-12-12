/**
 * Tablet plans.
 *
 * The official schedule comes from the Nikitabs 1,5 mg film kaplı tablet
 * Kullanma Talimatı and Kısa Ürün Bilgisi (both dated 22.12.2022).
 * See docs/ARASTIRMA.md for the comparison with the schedule the project
 * started from. Nothing in this file suggests a dose to anyone: it only
 * describes upper limits so the app can refuse to go past them.
 */

import type { Locale } from "./i18n";

export const TREATMENT_DAYS = 25;
export const LATEST_QUIT_DAY = 5;
export const OFFICIAL_SOURCE_DATE = "2022-12-22";

export interface PlanStage {
  /** First treatment day of the stage, 1-based, inclusive. */
  fromDay: number;
  /** Last treatment day of the stage, inclusive. */
  toDay: number;
  /** Minimum minutes between two tablets. */
  intervalMinutes: number;
  /** Most tablets allowed on one treatment day. */
  maxPerDay: number;
}

export interface TabletPlan {
  kind: "official" | "personal";
  stages: PlanStage[];
}

export const OFFICIAL_STAGES: readonly PlanStage[] = Object.freeze([
  { fromDay: 1, toDay: 3, intervalMinutes: 120, maxPerDay: 6 },
  { fromDay: 4, toDay: 12, intervalMinutes: 150, maxPerDay: 5 },
  { fromDay: 13, toDay: 16, intervalMinutes: 180, maxPerDay: 4 },
  { fromDay: 17, toDay: 20, intervalMinutes: 300, maxPerDay: 3 },
  { fromDay: 21, toDay: 25, intervalMinutes: 360, maxPerDay: 2 },
]);

/** Human text for each official stage, exactly as the KT words it. */
export const OFFICIAL_STAGE_TEXT: Record<number, string> = {
  1: "2 saatte bir 1 tablet, gece uyku saatleri hariç, günde en fazla 6 tablet",
  4: "2,5 saatte bir 1 tablet, günde en fazla 5 tablet",
  13: "3 saatte bir 1 tablet, günde en fazla 4 tablet",
  17: "5 saatte bir 1 tablet, günde en fazla 3 tablet",
  21: "6–8 saatte bir 1 tablet, günde 1–2 tablet",
};

/** The same text in English, translated from the KT wording. */
export const OFFICIAL_STAGE_TEXT_EN: Record<number, string> = {
  1: "1 tablet every 2 hours, except during night-time sleep, up to 6 tablets a day",
  4: "1 tablet every 2.5 hours, up to 5 tablets a day",
  13: "1 tablet every 3 hours, up to 4 tablets a day",
  17: "1 tablet every 5 hours, up to 3 tablets a day",
  21: "1 tablet every 6–8 hours, 1–2 tablets a day",
};

export function officialStageText(fromDay: number, locale: Locale = "tr"): string | undefined {
  return (locale === "en" ? OFFICIAL_STAGE_TEXT_EN : OFFICIAL_STAGE_TEXT)[fromDay];
}

export const OFFICIAL_PLAN: TabletPlan = { kind: "official", stages: [...OFFICIAL_STAGES] };

export function officialStageForDay(day: number): PlanStage | null {
  return OFFICIAL_STAGES.find((s) => day >= s.fromDay && day <= s.toDay) ?? null;
}

export function stageForDay(plan: TabletPlan, day: number): PlanStage | null {
  if (!Number.isInteger(day) || day < 1 || day > TREATMENT_DAYS) return null;
  return plan.stages.find((s) => day >= s.fromDay && day <= s.toDay) ?? null;
}

export interface PlanIssue {
  stageIndex: number;
  message: string;
}

/**
 * Checks a personal plan against the official upper limits.
 * A plan with any issue must not be activated.
 */
export function validatePersonalPlan(stages: PlanStage[], locale: Locale = "tr"): PlanIssue[] {
  const issues: PlanIssue[] = [];
  const en = locale === "en";
  if (stages.length === 0) {
    return [{ stageIndex: -1, message: en ? "Add at least one stage." : "En az bir aşama girmelisin." }];
  }
  const sorted = [...stages].sort((a, b) => a.fromDay - b.fromDay);
  let expectedFrom = 1;

  sorted.forEach((stage, index) => {
    const label = en ? `Days ${stage.fromDay}–${stage.toDay}` : `${stage.fromDay}–${stage.toDay}. günler`;
    if (!Number.isInteger(stage.fromDay) || !Number.isInteger(stage.toDay)) {
      issues.push({ stageIndex: index, message: en ? `${label}: days must be whole numbers.` : `${label}: gün değerleri tam sayı olmalı.` });
      return;
    }
    if (stage.fromDay !== expectedFrom) {
      issues.push({
        stageIndex: index,
        message:
          stage.fromDay > expectedFrom
            ? en
              ? `The plan has a gap from day ${expectedFrom} to day ${stage.fromDay - 1}.`
              : `${expectedFrom}. günden ${stage.fromDay - 1}. güne kadar plan boş kalıyor.`
            : en
              ? `${label} overlap the previous stage.`
              : `${label} bir önceki aşamayla çakışıyor.`,
      });
    }
    if (stage.toDay < stage.fromDay) {
      issues.push({ stageIndex: index, message: en ? `${label}: the last day cannot come before the first.` : `${label}: bitiş günü başlangıçtan önce olamaz.` });
    }
    if (stage.toDay > TREATMENT_DAYS) {
      issues.push({
        stageIndex: index,
        message: en
          ? `The patient leaflet sets treatment at ${TREATMENT_DAYS} days; days after day ${TREATMENT_DAYS} cannot be added.`
          : `Kullanma talimatına göre tedavi ${TREATMENT_DAYS} gün sürer; ${TREATMENT_DAYS}. günden sonrası eklenemez.`,
      });
    }
    if (!Number.isFinite(stage.maxPerDay) || stage.maxPerDay < 1 || !Number.isInteger(stage.maxPerDay)) {
      issues.push({ stageIndex: index, message: en ? `${label}: tablets per day must be a whole number of 1 or more.` : `${label}: günlük tablet sayısı 1 veya daha fazla tam sayı olmalı.` });
    }
    if (!Number.isFinite(stage.intervalMinutes) || stage.intervalMinutes <= 0) {
      issues.push({ stageIndex: index, message: en ? `${label}: the interval must be more than zero.` : `${label}: aralık sıfırdan büyük olmalı.` });
    }

    for (let day = Math.max(1, stage.fromDay); day <= Math.min(stage.toDay, TREATMENT_DAYS); day++) {
      const official = officialStageForDay(day);
      if (!official) continue;
      if (stage.maxPerDay > official.maxPerDay) {
        issues.push({
          stageIndex: index,
          message: en
            ? `The leaflet limit for day ${day} is ${official.maxPerDay} tablets; ${stage.maxPerDay} cannot be entered.`
            : `${day}. gün için kullanma talimatındaki üst sınır ${official.maxPerDay} tablet; ${stage.maxPerDay} girilemez.`,
        });
        break;
      }
      if (stage.intervalMinutes < official.intervalMinutes) {
        issues.push({
          stageIndex: index,
          message: en
            ? `The shortest interval in the leaflet for day ${day} is ${formatInterval(official.intervalMinutes, "en")}; a shorter interval cannot be entered.`
            : `${day}. gün için kullanma talimatındaki en kısa aralık ${formatInterval(official.intervalMinutes)}; daha kısa bir aralık girilemez.`,
        });
        break;
      }
    }
    expectedFrom = Math.max(expectedFrom, stage.toDay + 1);
  });

  return issues;
}

export function formatInterval(minutes: number, locale: Locale = "tr"): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (locale === "en") {
    const h = (n: number | string) => `${n} ${n === 1 ? "hour" : "hours"}`;
    if (rest === 0) return h(hours);
    if (rest === 30) return h(`${hours}.5`);
    if (hours === 0) return `${rest} minutes`;
    return `${h(hours)} ${rest} minutes`;
  }
  if (rest === 0) return `${hours} saat`;
  if (rest === 30) return `${hours},5 saat`;
  if (hours === 0) return `${rest} dakika`;
  return `${hours} saat ${rest} dakika`;
}
