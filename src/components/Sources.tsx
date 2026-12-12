export interface Source {
  title: string;
  href: string;
  note?: string;
}

export function Sources({ items, verified }: { items: Source[]; verified: string }) {
  return (
    <aside className="sources stack-sm" aria-label="Kaynaklar">
      <p>
        <strong>Kaynaklar</strong> · son kontrol {verified}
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
