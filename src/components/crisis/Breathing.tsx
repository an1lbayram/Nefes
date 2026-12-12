"use client";

import { useEffect, useState } from "react";
import { useLocale } from "../LocaleProvider";

const PHASES = [
  { key: "in", label: { tr: "Nefes al", en: "Breathe in" }, seconds: 4 },
  { key: "hold", label: { tr: "Tut", en: "Hold" }, seconds: 5 },
  { key: "out", label: { tr: "Yavaşça ver", en: "Breathe out slowly" }, seconds: 6 },
] as const;

const TEXT = {
  tr: {
    ready: "Hazır",
    how: "4 saniye al, 5 saniye tut, 6 saniyede ver. Altı tur, yaklaşık bir buçuk dakika.",
    stop: "Durdur",
    start: "Nefes egzersizini başlat",
    round: (n: number) => `Tur ${n} / 6`,
  },
  en: {
    ready: "Ready",
    how: "Breathe in for 4 seconds, hold for 5, breathe out over 6. Six rounds, about a minute and a half.",
    stop: "Stop",
    start: "Start the breathing exercise",
    round: (n: number) => `Round ${n} / 6`,
  },
} as const;

export function Breathing() {
  const locale = useLocale();
  const t = TEXT[locale];
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      const next = (index + 1) % PHASES.length;
      if (next === 0) {
        if (round + 1 >= 6) {
          setActive(false);
          setIndex(0);
          setRound(0);
          return;
        }
        setRound((r) => r + 1);
      }
      setIndex(next);
    }, PHASES[index].seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [active, index, round]);

  const phase = PHASES[index];
  return (
    <div className="stack" style={{ textAlign: "center" }}>
      <div className="breath" data-phase={active ? phase.key : undefined} aria-live="polite">
        {active ? phase.label[locale] : t.ready}
      </div>
      <p className="small muted">{t.how}</p>
      <div>
        <button type="button" className="btn" onClick={() => setActive((a) => !a)}>
          {active ? t.stop : t.start}
        </button>
      </div>
      {active && <p className="small faint">{t.round(round + 1)}</p>}
    </div>
  );
}
