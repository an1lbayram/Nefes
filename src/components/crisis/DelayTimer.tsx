"use client";

import { useEffect, useState } from "react";

const DURATION = 5 * 60;

export function DelayTimer() {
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
        {done
          ? "Beş dakika geçti. İstek hâlâ güçlüyse bir sonraki adıma geç ya da bir yakınını ara."
          : running
            ? "Çoğu istek birkaç dakika içinde zirve yapıp azalır. Sadece bekle."
            : "İstek geldiğinde hemen karar verme. Beş dakika bekle."}
      </p>
      <div className="row" style={{ justifyContent: "center" }}>
        {!running && !done && (
          <button type="button" className="btn btn-primary btn-large" onClick={() => setRunning(true)}>
            {left === DURATION ? "5 dakikayı başlat" : "Devam et"}
          </button>
        )}
        {running && (
          <button type="button" className="btn btn-large" onClick={() => setRunning(false)}>
            Duraklat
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
            Sıfırla
          </button>
        )}
      </div>
    </div>
  );
}
