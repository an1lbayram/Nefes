"use client";

import { useEffect, useState } from "react";

const PHASES = [
  { key: "in", label: "Nefes al", seconds: 4 },
  { key: "hold", label: "Tut", seconds: 5 },
  { key: "out", label: "Yavaşça ver", seconds: 6 },
] as const;

export function Breathing() {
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
        {active ? phase.label : "Hazır"}
      </div>
      <p className="small muted">4 saniye al, 5 saniye tut, 6 saniyede ver. Altı tur, yaklaşık bir buçuk dakika.</p>
      <div>
        <button type="button" className="btn" onClick={() => setActive((a) => !a)}>
          {active ? "Durdur" : "Nefes egzersizini başlat"}
        </button>
      </div>
      {active && <p className="small faint">Tur {round + 1} / 6</p>}
    </div>
  );
}
