"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { useLocale } from "./LocaleProvider";

/** Shown once the page has been scrolled more than this many viewport heights. */
const SHOW_AFTER = 1;

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const label = useLocale() === "en" ? "Back to top" : "Sayfanın başına dön";

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      setVisible(window.scrollY > window.innerHeight * SHOW_AFTER);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (!visible) return null;

  function toTop() {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    // Keyboard and screen reader users continue from the top of the content.
    const main = document.getElementById("icerik");
    if (main) {
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }
  }

  return (
    <button
      type="button"
      className="back-to-top"
      onClick={toTop}
      aria-label={label}
      title={label}
      data-testid="back-to-top"
    >
      <Icon name="arrowUp" />
    </button>
  );
}
