"use client";

import { useEffect, useState } from "react";
import { useLocale } from "../LocaleProvider";

const DURATION = 5 * 60;

const TEXT = {
  tr: {
    done: "Beş dakika geçti. İstek hâlâ güçlüyse bir sonraki adıma geç ya da bir yakınını ara.",
    running: "Çoğu istek birkaç dakika içinde zirve yapıp azalır. Sadece bekle.",
    idle: "İstek geldiğinde hemen karar verme. Beş dakika bekle.",
    start: "5 dakikayı başlat",
    resume: "Devam et",
    pause: "Duraklat",
    reset: "Sıfırla",
  },
  en: {
    done: "Five minutes have passed. If the urge is still strong, move on to the next step or call someone close to you.",
    running: "Most urges peak within a few minutes and then ease. Just wait.",
    idle: "When an urge comes, don't decide straight away. Wait five minutes.",
    start: "Start 5 minutes",
    resume: "Resume",
    pause: "Pause",
    reset: "Reset",
  },
} as const;

export function DelayTimer() {
  const t = TEXT[useLocale()];
  const [left, setLeft] = useState(DURATION);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const end = Date.now() + left * 1000;
    const timer = window.setInterval(() => {
      const rest = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(rest);
      if (rest === 0) setRunning(false);
    }, 250);
    return () => window.clearInterval(timer);
    // `left` is read once when the timer starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const minutes = Math.floor(left / 60);
  const seconds = left % 60;
  const done = left === 0;

  return (
    <div className="stack" style={{ textAlign: "center" }}>
      <p className="timer" role="timer" aria-live="off">
        {minutes}:{String(seconds).padStart(2, "0")}
      </p>
      <p className="muted" aria-live="polite">
        {done ? t.done : running ? t.running : t.idle}
      </p>
      <div className="row" style={{ justifyContent: "center" }}>
        {!running && !done && (
          <button type="button" className="btn btn-primary btn-large" onClick={() => setRunning(true)}>
            {left === DURATION ? t.start : t.resume}
          </button>
        )}
        {running && (
          <button type="button" className="btn btn-large" onClick={() => setRunning(false)}>
            {t.pause}
          </button>
        )}
        {(done || left !== DURATION) && (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              setRunning(false);
              setLeft(DURATION);
            }}
          >
            {t.reset}
          </button>
        )}
      </div>
    </div>
  );
}
