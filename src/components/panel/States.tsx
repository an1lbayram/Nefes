"use client";

import Link from "next/link";

export function Loading({ title = "Panel" }: { title?: string }) {
  return (
    <div className="wrap narrow page-head" aria-busy="true">
      <h1 className="visually-hidden">{title}</h1>
      <p className="muted" role="status">
        Kayıtların yükleniyor…
      </p>
    </div>
  );
}

export function CorruptState({ onReset }: { onReset: () => void }) {
  return (
    <div className="wrap narrow page-head stack">
      <h1>Kayıtlar okunamadı</h1>
      <p className="muted">
        Bu tarayıcıdaki Nefes verisi beklenen biçimde değil. Elinde bir yedek dosyası varsa Ayarlar&apos;dan içe aktarabilir ya da
        sıfırdan başlayabilirsin.
      </p>
      <div className="row">
        <Link href="/panel/ayarlar#veri" className="btn btn-primary">
          Yedekten yükle
        </Link>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            if (window.confirm("Bu tarayıcıdaki Nefes verisi silinecek. Devam edilsin mi?")) onReset();
          }}
        >
          Sıfırdan başla
        </button>
      </div>
    </div>
  );
}

export function NeedsSetup() {
  return (
    <div className="wrap narrow page-head stack">
      <h1>Önce planını kur</h1>
      <p className="muted">Bu sayfa, panelde planını kurduktan sonra dolacak.</p>
      <p>
        <Link href="/panel" className="btn btn-primary">
          Panele git
        </Link>
      </p>
    </div>
  );
}
