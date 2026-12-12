"use client";

import { useId, useState, type FormEvent } from "react";
import { addReason, moveReason, removeReason } from "@/lib/reasons";
import { MAX_REASON_LENGTH, MAX_REASONS, type AppState } from "@/lib/schema";
import { useLocale } from "../LocaleProvider";

type Update = (next: AppState | ((prev: AppState) => AppState)) => void;

const TEXT = {
  tr: {
    title: "Neden bırakıyorum",
    lead: "Bırakma nedenlerini kendi sözlerinle yaz. Zor an sayfasında en üstte görünür ve yalnızca bu cihazda kalır.",
    label: "Yeni neden",
    placeholder: "Örneğin: Kızımla merdivenleri rahat çıkmak",
    add: "Ekle",
    empty: "Henüz bir neden yazmadın.",
    up: (r: string) => `“${r}” nedenini yukarı taşı`,
    down: (r: string) => `“${r}” nedenini aşağı taşı`,
    remove: (r: string) => `“${r}” nedenini sil`,
    count: (n: number) => `${n}/${MAX_REASONS}`,
    errors: {
      empty: "Önce bir neden yaz.",
      "too-long": `En fazla ${MAX_REASON_LENGTH} karakter yazabilirsin.`,
      full: `En fazla ${MAX_REASONS} neden ekleyebilirsin. Yer açmak için birini sil.`,
      duplicate: "Bu neden listende zaten var.",
    },
    added: "Eklendi.",
  },
  en: {
    title: "Why I'm quitting",
    lead: "Write your reasons for quitting in your own words. They show at the top of the craving help page and stay on this device only.",
    label: "New reason",
    placeholder: "For example: climbing the stairs with my daughter without getting out of breath",
    add: "Add",
    empty: "You haven't written a reason yet.",
    up: (r: string) => `Move “${r}” up`,
    down: (r: string) => `Move “${r}” down`,
    remove: (r: string) => `Delete “${r}”`,
    count: (n: number) => `${n}/${MAX_REASONS}`,
    errors: {
      empty: "Write a reason first.",
      "too-long": `You can write up to ${MAX_REASON_LENGTH} characters.`,
      full: `You can add up to ${MAX_REASONS} reasons. Delete one to make room.`,
      duplicate: "This reason is already on your list.",
    },
    added: "Added.",
  },
} as const;

export function ReasonsEditor({ state, update }: { state: AppState; update: Update }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [text, setText] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const inputId = useId();
  const { reasons } = state;

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = addReason(state, text);
    if (!result.ok) {
      setMessage({ ok: false, text: t.errors[result.reason] });
      return;
    }
    update(result.state);
    setText("");
    setMessage({ ok: true, text: t.added });
  }

  return (
    <section className="card stack" id="nedenler" aria-labelledby="reasons-title">
      <div className="card-head" style={{ marginBottom: 0 }}>
        <h2 id="reasons-title" style={{ fontSize: "var(--step-2)" }}>
          {t.title}
        </h2>
        <span className="tag">{t.count(reasons.length)}</span>
      </div>
      <p className="small muted">{t.lead}</p>

      {reasons.length === 0 ? (
        <p className="small faint">{t.empty}</p>
      ) : (
        <ol className="reason-edit-list">
          {reasons.map((reason, i) => (
            <li key={`${i}-${reason}`}>
              <span className="reason-text">{reason}</span>
              <span className="reason-actions">
                <button type="button" className="btn btn-icon" aria-label={t.up(reason)} disabled={i === 0} onClick={() => update((s) => moveReason(s, i, -1))}>
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn-icon"
                  aria-label={t.down(reason)}
                  disabled={i === reasons.length - 1}
                  onClick={() => update((s) => moveReason(s, i, 1))}
                >
                  ↓
                </button>
                <button type="button" className="btn btn-icon btn-danger" aria-label={t.remove(reason)} onClick={() => update((s) => removeReason(s, i))}>
                  ×
                </button>
              </span>
            </li>
          ))}
        </ol>
      )}

      {reasons.length < MAX_REASONS && (
        <form className="stack-sm" onSubmit={submit}>
          <label htmlFor={inputId}>{t.label}</label>
          <div className="input-row">
            <input
              id={inputId}
              type="text"
              value={text}
              maxLength={MAX_REASON_LENGTH}
              placeholder={t.placeholder}
              autoComplete="off"
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              {t.add}
            </button>
          </div>
        </form>
      )}
      {message && (
        <p className={message.ok ? "small" : "error"} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}
    </section>
  );
}
