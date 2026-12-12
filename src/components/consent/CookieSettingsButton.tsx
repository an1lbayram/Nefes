"use client";

import { useLocale } from "../LocaleProvider";
import { openConsentPreferences } from "./useConsent";

export function CookieSettingsButton({ className = "link-button", children }: { className?: string; children?: string }) {
  const locale = useLocale();
  const label = children ?? (locale === "en" ? "Cookie preferences" : "Çerez tercihleri");
  return (
    <button type="button" className={className} onClick={openConsentPreferences} aria-haspopup="dialog">
      {label}
    </button>
  );
}
