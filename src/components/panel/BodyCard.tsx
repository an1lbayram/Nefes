import { HEALTH_SOURCES, type HealthSourceId, type Milestone } from "@/lib/milestones";
import type { Locale, Localized } from "@/lib/i18n";

const SHORT: Record<HealthSourceId, Localized> = {
  who: { tr: "DSÖ", en: "WHO" },
  nhs: { tr: "NHS", en: "NHS" },
  cdc: { tr: "CDC", en: "CDC" },
};

/** A small card with what tends to change in the body by a milestone, and its source. */
export function BodyCard({ milestone, reached, locale, when }: { milestone: Milestone; reached: boolean; locale: Locale; when?: string }) {
  if (!milestone.body) return null;
  const en = locale === "en";
  return (
    <article className={reached ? "body-card is-reached" : "body-card"}>
      <div className="body-card-head">
        <strong>{milestone.title[locale]}</strong>
        <span className={reached ? "tag tag-green" : "tag"}>{reached ? (en ? "✓ reached" : "✓ ulaştın") : when ? (en ? `in ${when}` : `${when} sonra`) : en ? "ahead" : "sırada"}</span>
      </div>
      <p>{milestone.body.text[locale]}</p>
      <p className="faint">
        {en ? "Source: " : "Kaynak: "}
        {milestone.body.sources.map((id, i) => (
          <span key={id}>
            {i > 0 ? ", " : ""}
            <a href={HEALTH_SOURCES[id].url} rel="noopener noreferrer" target="_blank">
              {SHORT[id][locale]}
              <span className="visually-hidden"> · {HEALTH_SOURCES[id].name[locale].replace(/^[^·]+·\s*/, "")} {en ? "(opens in a new tab)" : "(yeni sekmede açılır)"}</span>
            </a>
          </span>
        ))}
      </p>
    </article>
  );
}
