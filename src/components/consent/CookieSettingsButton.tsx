"use client";

import { openConsentPreferences } from "./useConsent";

export function CookieSettingsButton({ className = "link-button", children = "Çerez tercihleri" }: { className?: string; children?: string }) {
  return (
    <button type="button" className={className} onClick={openConsentPreferences} aria-haspopup="dialog">
      {children}
    </button>
  );
}
