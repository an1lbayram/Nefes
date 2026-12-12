"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { quitInstant } from "@/lib/quit";
import { computeSavings } from "@/lib/savings";
import type { Profile } from "@/lib/schema";
import { shareCardFileName, shareCardText } from "@/lib/share-card";
import { siteHost } from "@/lib/site";
import { useLocale } from "../LocaleProvider";
import { Modal } from "../Modal";
import { canvasToBlob, drawShareCard } from "./drawShareCard";

const TEXT = {
  tr: {
    open: "Paylaşım kartı oluştur",
    title: "Paylaşım kartı",
    lead: "Kartta yalnızca geçen süre ve kilometre taşı yer alır. Sağlık ya da ilaç bilgisi eklenmez.",
    money: "Biriken tutarı da ekle",
    share: "Paylaş",
    download: "Görseli indir",
    close: "Kapat",
    shared: "Paylaşım penceresi açıldı.",
    downloaded: "Görsel indirildi.",
    failed: "Görsel hazırlanamadı. Tarayıcın bu özelliği desteklemiyor olabilir.",
    preview: "Kartın önizlemesi",
  },
  en: {
    open: "Create a share card",
    title: "Share card",
    lead: "The card shows only time since you quit and your milestone. No health or medicine details are added.",
    money: "Include the money kept",
    share: "Share",
    download: "Download image",
    close: "Close",
    shared: "The share sheet opened.",
    downloaded: "Image downloaded.",
    failed: "The image couldn't be made. Your browser may not support this.",
    preview: "Card preview",
  },
} as const;

export function ShareMilestone({ profile, now }: { profile: Profile; now: number }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [open, setOpen] = useState(false);
  const [withMoney, setWithMoney] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [canShareFiles, setCanShareFiles] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blobRef = useRef<Blob | null>(null);

  // Freeze the moment when the dialog opens, so the image does not change while it is shown.
  const [frozenAt, setFrozenAt] = useState(now);
  const elapsed = Math.max(0, frozenAt - quitInstant(profile));
  const text = useMemo(() => {
    const money = withMoney
      ? computeSavings({ perDay: profile.cigarettesPerDay, packSize: profile.packSize, packPrice: profile.packPrice }, elapsed).soFar
      : undefined;
    return shareCardText({ elapsedMs: elapsed, locale, siteHost: siteHost(), moneyKept: money });
  }, [elapsed, locale, profile.cigarettesPerDay, profile.packPrice, profile.packSize, withMoney]);
  const fileName = shareCardFileName(elapsed, locale);

  useEffect(() => {
    if (!open) return;
    let url: string | null = null;
    let cancelled = false;
    const canvas = canvasRef.current ?? document.createElement("canvas");
    canvasRef.current = canvas;
    drawShareCard(canvas, text);
    void canvasToBlob(canvas).then((blob) => {
      if (cancelled) return;
      blobRef.current = blob;
      if (!blob) {
        setStatus(t.failed);
        setPreview(null);
        return;
      }
      url = URL.createObjectURL(blob);
      setPreview(url);
      const file = new File([blob], fileName, { type: "image/png" });
      setCanShareFiles(typeof navigator.canShare === "function" && navigator.canShare({ files: [file] }));
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [open, text, fileName, t.failed]);

  function download() {
    if (!preview) return;
    const a = document.createElement("a");
    a.href = preview;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatus(t.downloaded);
  }

  async function share() {
    const blob = blobRef.current;
    if (!blob) return;
    const file = new File([blob], fileName, { type: "image/png" });
    try {
      await navigator.share({ files: [file], text: text.summary });
      setStatus(t.shared);
    } catch (error) {
      // Closing the share sheet is not an error worth showing.
      if (error instanceof DOMException && error.name === "AbortError") return;
      download();
    }
  }

  return (
    <>
      <button
        type="button"
        className="btn"
        onClick={() => {
          setFrozenAt(Date.now());
          setStatus("");
          setOpen(true);
        }}
        aria-haspopup="dialog"
      >
        {t.open}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.title}>
        <p className="small muted">{t.lead}</p>
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local blob preview, nothing to optimise
          <img className="share-preview" src={preview} alt={`${t.preview}: ${text.summary}${text.milestone ? ` ${text.milestone}.` : ""}`} width={1080} height={1350} />
        ) : (
          <div className="share-preview" style={{ aspectRatio: "4 / 5" }} aria-hidden="true" />
        )}
        <label className="check">
          <input type="checkbox" checked={withMoney} onChange={(e) => setWithMoney(e.target.checked)} />
          <span>{t.money}</span>
        </label>
        <div className="row">
          {canShareFiles && (
            <button type="button" className="btn btn-primary" onClick={() => void share()} disabled={!preview}>
              {t.share}
            </button>
          )}
          <button type="button" className={canShareFiles ? "btn" : "btn btn-primary"} onClick={download} disabled={!preview}>
            {t.download}
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>
            {t.close}
          </button>
        </div>
        <p role="status" className="small muted">
          {status}
        </p>
      </Modal>
    </>
  );
}
