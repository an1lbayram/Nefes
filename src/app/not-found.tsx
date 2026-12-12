import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap narrow page-head stack">
      <p className="eyebrow">404</p>
      <h1>Bu sayfa bulunamadı</h1>
      <p className="muted">Adres değişmiş ya da yanlış yazılmış olabilir.</p>
      <div className="row">
        <Link href="/panel" className="btn btn-primary">
          Panele dön
        </Link>
        <Link href="/kriz" className="btn">
          Zor an sayfası
        </Link>
      </div>
    </div>
  );
}
