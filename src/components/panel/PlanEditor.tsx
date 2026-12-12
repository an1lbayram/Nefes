"use client";

import { formatInterval, OFFICIAL_STAGES, validatePersonalPlan, type PlanStage } from "@/lib/plan";
import { useLocale } from "../LocaleProvider";

const TEXT = {
  tr: {
    days: "Günler",
    shortest: "En kısa aralık",
    perDay: "Günde en fazla",
    tablets: (n: number) => `${n} tablet`,
    intro: "Hekiminin ya da eczacının sana verdiği planı gir. Aralık kullanma talimatındakinden kısa, günlük sayı ondan fazla olamaz.",
    from: "Başlangıç günü",
    to: "Bitiş günü",
    interval: "Aralık (dakika)",
    action: "İşlem",
    fromAria: (n: number) => `${n}. aşama başlangıç günü`,
    toAria: (n: number) => `${n}. aşama bitiş günü`,
    intervalAria: (n: number) => `${n}. aşama aralık, dakika`,
    maxAria: (n: number) => `${n}. aşama günlük en fazla tablet`,
    del: "Sil",
    add: "Aşama ekle",
    reset: "Talimattaki değerlere dön",
    blocked: "Bu plan etkinleştirilemez:",
  },
  en: {
    days: "Days",
    shortest: "Shortest interval",
    perDay: "At most per day",
    tablets: (n: number) => `${n} tablet${n === 1 ? "" : "s"}`,
    intro:
      "Enter the plan your doctor or pharmacist gave you. The interval cannot be shorter, and the daily number cannot be higher, than in the patient leaflet.",
    from: "First day",
    to: "Last day",
    interval: "Interval (minutes)",
    action: "Action",
    fromAria: (n: number) => `Stage ${n} first day`,
    toAria: (n: number) => `Stage ${n} last day`,
    intervalAria: (n: number) => `Stage ${n} interval, minutes`,
    maxAria: (n: number) => `Stage ${n} most tablets per day`,
    del: "Delete",
    add: "Add stage",
    reset: "Back to the leaflet values",
    blocked: "This plan cannot be activated:",
  },
} as const;

export function PlanTable({ stages }: { stages: PlanStage[] }) {
  const locale = useLocale();
  const t = TEXT[locale];
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{t.days}</th>
            <th>{t.shortest}</th>
            <th className="num">{t.perDay}</th>
          </tr>
        </thead>
        <tbody>
          {stages.map((s) => (
            <tr key={s.fromDay}>
              <td>
                {s.fromDay}–{s.toDay}
              </td>
              <td>{formatInterval(s.intervalMinutes, locale)}</td>
              <td className="num">{t.tablets(s.maxPerDay)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Editor for a personal plan given by a doctor or pharmacist; never above the official limits. */
export function PlanEditor({ stages, onChange }: { stages: PlanStage[]; onChange: (stages: PlanStage[]) => void }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const issues = validatePersonalPlan(stages, locale);
  const set = (index: number, patch: Partial<PlanStage>) =>
    onChange(stages.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  return (
    <div className="stack">
      <p className="small muted">{t.intro}</p>
      <div className="table-wrap plan-editor">
        <table>
          <thead>
            <tr>
              <th>{t.from}</th>
              <th>{t.to}</th>
              <th>{t.interval}</th>
              <th>{t.perDay}</th>
              <th>
                <span className="visually-hidden">{t.action}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {stages.map((s, i) => (
              <tr key={i}>
                <td data-label={t.from}>
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={t.fromAria(i + 1)}
                    min={1}
                    max={25}
                    value={s.fromDay}
                    onChange={(e) => set(i, { fromDay: Number(e.target.value) })}
                  />
                </td>
                <td data-label={t.to}>
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={t.toAria(i + 1)}
                    min={1}
                    max={25}
                    value={s.toDay}
                    onChange={(e) => set(i, { toDay: Number(e.target.value) })}
                  />
                </td>
                <td data-label={t.interval}>
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={t.intervalAria(i + 1)}
                    min={1}
                    step={15}
                    value={s.intervalMinutes}
                    onChange={(e) => set(i, { intervalMinutes: Number(e.target.value) })}
                  />
                </td>
                <td data-label={t.perDay}>
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={t.maxAria(i + 1)}
                    min={1}
                    max={6}
                    value={s.maxPerDay}
                    onChange={(e) => set(i, { maxPerDay: Number(e.target.value) })}
                  />
                </td>
                <td className="plan-editor-action">
                  <button
                    type="button"
                    className="btn btn-quiet"
                    onClick={() => onChange(stages.filter((_, j) => j !== i))}
                    disabled={stages.length === 1}
                  >
                    {t.del}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        <button
          type="button"
          className="btn"
          onClick={() => {
            const last = stages[stages.length - 1];
            const from = last ? Math.min(25, last.toDay + 1) : 1;
            onChange([...stages, { fromDay: from, toDay: 25, intervalMinutes: 360, maxPerDay: 1 }]);
          }}
        >
          {t.add}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => onChange(OFFICIAL_STAGES.map((s) => ({ ...s })))}>
          {t.reset}
        </button>
      </div>
      {issues.length > 0 && (
        <div className="notice notice-caution" role="alert">
          <p>
            <strong>{t.blocked}</strong>
          </p>
          <ul>
            {issues.map((issue, i) => (
              <li key={i}>{issue.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
