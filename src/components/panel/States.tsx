"use client";

import Link from "next/link";
import { href } from "@/lib/i18n";
import { useLocale } from "../LocaleProvider";

const TEXT = {
  tr: {
    loading: "Kayıtların yükleniyor…",
    corruptTitle: "Kayıtlar okunamadı",
    corrupt:
      "Bu tarayıcıdaki Nefes verisi beklenen biçimde değil. Elinde bir yedek dosyası varsa Ayarlar'dan içe aktarabilir ya da sıfırdan başlayabilirsin.",
    restore: "Yedekten yükle",
    resetConfirm: "Bu tarayıcıdaki Nefes verisi silinecek. Devam edilsin mi?",
    reset: "Sıfırdan başla",
    setupTitle: "Önce planını kur",
    setup: "Bu sayfa, panelde planını kurduktan sonra dolacak.",
    toPanel: "Panele git",
  },
  en: {
    loading: "Loading your records…",
    corruptTitle: "Your records couldn't be read",
    corrupt:
      "The Nefes data in this browser is not in the expected format. If you have a backup file, you can import it in Settings, or start over.",
    restore: "Restore a backup",
    resetConfirm: "The Nefes data in this browser will be deleted. Continue?",
    reset: "Start over",
    setupTitle: "Set up your plan first",
    setup: "This page fills in once you set up your plan on the dashboard.",
    toPanel: "Go to the dashboard",
  },
} as const;

export function Loading({ title }: { title?: string }) {
  const locale = useLocale();
  return (
    <div className="wrap narrow page-head" aria-busy="true">
      <h1 className="visually-hidden">{title ?? (locale === "en" ? "Dashboard" : "Panel")}</h1>
      <p className="muted" role="status">
        {TEXT[locale].loading}
      </p>
    </div>
  );
}

export function CorruptState({ onReset }: { onReset: () => void }) {
  const locale = useLocale();
  const t = TEXT[locale];
  return (
    <div className="wrap narrow page-head stack">
      <h1>{t.corruptTitle}</h1>
      <p className="muted">{t.corrupt}</p>
      <div className="row">
        <Link href={href("settings", locale, "veri")} className="btn btn-primary">
          {t.restore}
        </Link>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            if (window.confirm(t.resetConfirm)) onReset();
          }}
        >
          {t.reset}
        </button>
      </div>
    </div>
  );
}

export function NeedsSetup() {
  const locale = useLocale();
  const t = TEXT[locale];
  return (
    <div className="wrap narrow page-head stack">
      <h1>{t.setupTitle}</h1>
      <p className="muted">{t.setup}</p>
      <p>
        <Link href={href("panel", locale)} className="btn btn-primary">
          {t.toPanel}
        </Link>
      </p>
    </div>
  );
}
