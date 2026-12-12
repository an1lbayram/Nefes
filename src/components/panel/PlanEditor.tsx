"use client";

import { formatInterval, OFFICIAL_STAGES, validatePersonalPlan, type PlanStage } from "@/lib/plan";

export function PlanTable({ stages }: { stages: PlanStage[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Günler</th>
            <th>En kısa aralık</th>
            <th className="num">Günde en fazla</th>
          </tr>
        </thead>
        <tbody>
          {stages.map((s) => (
            <tr key={s.fromDay}>
              <td>
                {s.fromDay}–{s.toDay}
              </td>
              <td>{formatInterval(s.intervalMinutes)}</td>
              <td className="num">{s.maxPerDay} tablet</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Editor for a personal plan given by a doctor or pharmacist; never above the official limits. */
export function PlanEditor({ stages, onChange }: { stages: PlanStage[]; onChange: (stages: PlanStage[]) => void }) {
  const issues = validatePersonalPlan(stages);
  const set = (index: number, patch: Partial<PlanStage>) =>
    onChange(stages.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  return (
    <div className="stack">
      <p className="small muted">
        Hekiminin ya da eczacının sana verdiği planı gir. Aralık kullanma talimatındakinden kısa, günlük sayı ondan fazla olamaz.
      </p>
      <div className="table-wrap plan-editor">
        <table>
          <thead>
            <tr>
              <th>Başlangıç günü</th>
              <th>Bitiş günü</th>
              <th>Aralık (dakika)</th>
              <th>Günde en fazla</th>
              <th>
                <span className="visually-hidden">İşlem</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {stages.map((s, i) => (
              <tr key={i}>
                <td data-label="Başlangıç günü">
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={`${i + 1}. aşama başlangıç günü`}
                    min={1}
                    max={25}
                    value={s.fromDay}
                    onChange={(e) => set(i, { fromDay: Number(e.target.value) })}
                  />
                </td>
                <td data-label="Bitiş günü">
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={`${i + 1}. aşama bitiş günü`}
                    min={1}
                    max={25}
                    value={s.toDay}
                    onChange={(e) => set(i, { toDay: Number(e.target.value) })}
                  />
                </td>
                <td data-label="Aralık (dakika)">
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={`${i + 1}. aşama aralık, dakika`}
                    min={1}
                    step={15}
                    value={s.intervalMinutes}
                    onChange={(e) => set(i, { intervalMinutes: Number(e.target.value) })}
                  />
                </td>
                <td data-label="Günde en fazla">
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={`${i + 1}. aşama günlük en fazla tablet`}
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
                    Sil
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
          Aşama ekle
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => onChange(OFFICIAL_STAGES.map((s) => ({ ...s })))}>
          Talimattaki değerlere dön
        </button>
      </div>
      {issues.length > 0 && (
        <div className="notice notice-caution" role="alert">
          <p>
            <strong>Bu plan etkinleştirilemez:</strong>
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
