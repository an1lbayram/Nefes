"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "./LocaleProvider";

const CREDIT_URL = "https://an1lbayram.vercel.app";

/**
 * "<Created by an1lbayram/>" signature button. On hover or keyboard focus the
 * border lights up, the brackets open and a caret blinks. On touch screens the
 * footer copy plays the same animation while it is on screen (`live`).
 */
export function CreditLink({ placement, live = false }: { placement: "header" | "footer"; live?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const locale = useLocale();

  useEffect(() => {
    const el = ref.current;
    if (!live || !el || !window.matchMedia("(hover: none)").matches) return;
    const observer = new IntersectionObserver(([entry]) => el.classList.toggle("is-live", entry.isIntersecting), {
      threshold: 0.6,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [live]);

  return (
    <a
      ref={ref}
      className={placement === "header" ? "credit-btn credit-btn-small" : "credit-btn"}
      href={CREDIT_URL}
      target="_blank"
      rel="noopener"
      data-testid={`credit-link-${placement}`}
    >
      <span className="credit-bracket">&lt;</span>
      <span className="credit-label">
        Created by <span className="credit-name">an1lbayram</span>
      </span>
      <span className="credit-bracket">/&gt;</span>
      <span className="credit-caret" aria-hidden="true" />
      <span className="credit-line" aria-hidden="true" />
      <span className="visually-hidden">{locale === "en" ? "(opens in a new tab)" : "(yeni sekmede açılır)"}</span>
    </a>
  );
}
