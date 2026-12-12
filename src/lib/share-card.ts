import type { Locale } from "./i18n";
import { reachedMilestones } from "./milestones";
import { formatMoney } from "./savings";
import { DAY, HOUR, MINUTE } from "./time";

/**
 * Text for the milestone share image. On purpose it holds no health,
 * treatment or medicine details: only time since quitting, the latest
 * milestone and, if the person chooses, the money kept.
 */
export interface ShareCardText {
  /** Big figure, e.g. "12". */
  figure: string;
  /** The line under the figure, e.g. "gündür sigarasızım". */
  caption: string;
  /** "Kilometre taşı: 1 hafta", or null before the first one. */
  milestone: string | null;
  /** "₺1.234 biriktirdim", only when asked for. */
  money: string | null;
  /** Site name and address. */
  footer: string;
  /** One sentence describing the image, for alt text and the share message. */
  summary: string;
}

export interface ShareCardInput {
  elapsedMs: number;
  locale: Locale;
  siteHost: string;
  /** Money kept so far; leave out to keep it off the card. */
  moneyKept?: number;
}

function figureAndCaption(elapsedMs: number, locale: Locale): { figure: number; caption: string } {
  const en = locale === "en";
  if (elapsedMs >= DAY) {
    const n = Math.floor(elapsedMs / DAY);
    return { figure: n, caption: en ? (n === 1 ? "day smoke-free" : "days smoke-free") : "gündür sigarasızım" };
  }
  if (elapsedMs >= HOUR) {
    const n = Math.floor(elapsedMs / HOUR);
    return { figure: n, caption: en ? (n === 1 ? "hour smoke-free" : "hours smoke-free") : "saattir sigarasızım" };
  }
  const n = Math.max(0, Math.floor(elapsedMs / MINUTE));
  return { figure: n, caption: en ? (n === 1 ? "minute smoke-free" : "minutes smoke-free") : "dakikadır sigarasızım" };
}

export function shareCardText({ elapsedMs, locale, siteHost, moneyKept }: ShareCardInput): ShareCardText {
  const en = locale === "en";
  const { figure, caption } = figureAndCaption(Math.max(0, elapsedMs), locale);
  const reached = reachedMilestones(elapsedMs);
  const latest = reached[reached.length - 1];
  const milestone = latest ? `${en ? "Milestone" : "Kilometre taşı"}: ${latest.title[locale]}` : null;
  const money =
    moneyKept !== undefined && moneyKept >= 1
      ? en
        ? `${formatMoney(moneyKept, false, "en")} kept`
        : `${formatMoney(moneyKept, false, "tr")} biriktirdim`
      : null;
  const figureText = figure.toLocaleString(en ? "en-GB" : "tr-TR");
  const summary = en
    ? `${figureText} ${caption}${money ? `, ${money}` : ""}.`
    : `${figureText} ${caption}${money ? `, ${money}` : ""}.`;
  return { figure: figureText, caption, milestone, money, footer: `Nefes · ${siteHost}`, summary };
}

/** File name for the downloaded or shared image. */
export function shareCardFileName(elapsedMs: number, locale: Locale): string {
  const days = Math.floor(Math.max(0, elapsedMs) / DAY);
  return locale === "en" ? `nefes-${days}-days.png` : `nefes-${days}-gun.png`;
}
