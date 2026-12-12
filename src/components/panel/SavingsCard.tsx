"use client";

import { computeSavings, formatMoney, formatNumber } from "@/lib/savings";
import type { Profile } from "@/lib/schema";
import { useLocale } from "../LocaleProvider";

const TEXT = {
  tr: {
    title: "Biriken tutar",
    estimate: "tahmini",
    soFar: "şimdiye kadar",
    labels: ["günlük", "haftalık", "aylık", "yıllık", "kullanılmayan adet", "satın alınmayan paket"],
    note: (perDay: number, price: string) =>
      `Girdiğin günlük adet (${perDay}) ve paket fiyatıyla (${price}) hesaplanır. Fiyat değişirse Ayarlar'dan güncelleyebilirsin.`,
  },
  en: {
    title: "Money kept",
    estimate: "estimate",
    soFar: "so far",
    labels: ["a day", "a week", "a month", "a year", "not used", "packs not bought"],
    note: (perDay: number, price: string) =>
      `Worked out from the daily number (${perDay}) and pack price (${price}) you entered. If the price changes, you can update it in Settings.`,
  },
} as const;

export function SavingsCard({ profile, elapsedMs }: { profile: Profile; elapsedMs: number }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const s = computeSavings(
    { perDay: profile.cigarettesPerDay, packSize: profile.packSize, packPrice: profile.packPrice },
    elapsedMs,
  );
  const figures = [
    formatMoney(s.daily, false, locale),
    formatMoney(s.weekly, false, locale),
    formatMoney(s.monthly, false, locale),
    formatMoney(s.yearly, false, locale),
    formatNumber(s.itemsNotUsed, locale),
    formatNumber(s.packsNotBought, locale),
  ];
  return (
    <section className="card" aria-labelledby="savings-title">
      <div className="card-head">
        <h2 id="savings-title" style={{ fontSize: "var(--step-2)" }}>
          {t.title}
        </h2>
        <span className="tag">{t.estimate}</span>
      </div>
      <div className="figure" style={{ marginBottom: "var(--space-5)" }}>
        <strong style={{ fontSize: "var(--step-4)" }}>{formatMoney(s.soFar, false, locale)}</strong>
        <span>{t.soFar}</span>
      </div>
      <div className="figures figures-4">
        {figures.map((value, i) => (
          <div className="figure" key={t.labels[i]}>
            <strong>{value}</strong>
            <span>{t.labels[i]}</span>
          </div>
        ))}
      </div>
      <p className="small faint" style={{ marginTop: "var(--space-4)" }}>
        {t.note(profile.cigarettesPerDay, formatMoney(profile.packPrice, true, locale))}
      </p>
    </section>
  );
}
