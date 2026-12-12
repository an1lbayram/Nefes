import type { Locale } from "@/lib/i18n";

export interface Source {
  title: string;
  href: string;
  note?: string;
}

export function Sources({ items, verified, locale = "tr" }: { items: Source[]; verified: string; locale?: Locale }) {
  const en = locale === "en";
  return (
    <aside className="sources stack-sm" aria-label={en ? "Sources" : "Kaynaklar"}>
      <p>
        <strong>{en ? "Sources" : "Kaynaklar"}</strong> · {en ? "last checked" : "son kontrol"} {verified}
      </p>
      <ul>
        {items.map((s) => (
          <li key={s.href}>
            <a href={s.href} rel="noopener noreferrer" target="_blank">
              {s.title}
            </a>
            {s.note ? ` · ${s.note}` : null}
          </li>
        ))}
      </ul>
    </aside>
  );
}
