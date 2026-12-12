import type { Localized } from "./i18n";
import { DAY, HOUR, MINUTE } from "./time";

/**
 * Health sources for the body-change cards. Each card repeats its source's
 * claim in plain words and no more; timings vary from person to person.
 */
export type HealthSourceId = "who" | "nhs" | "cdc";

export const HEALTH_SOURCES: Record<HealthSourceId, { name: Localized; url: string }> = {
  who: {
    name: { tr: "DSÖ · Sigarayı bırakmanın sağlığa yararları", en: "WHO · Health benefits of smoking cessation" },
    url: "https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation",
  },
  nhs: {
    name: { tr: "NHS · Bıraktığında ne olur?", en: "NHS · What happens when you quit?" },
    url: "https://www.nhs.uk/better-health/quit-smoking/",
  },
  cdc: {
    name: { tr: "CDC · Sık görülen 7 yoksunluk belirtisi", en: "CDC · 7 common withdrawal symptoms" },
    url: "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/7-common-withdrawal-symptoms/",
  },
};

/** When the sources above were last read against these cards. */
export const HEALTH_SOURCES_CHECKED = "2026-12-12";

export interface BodyChange {
  text: Localized;
  sources: HealthSourceId[];
}

export interface Milestone {
  id: string;
  afterMs: number;
  /** Whole years after quitting, for milestones counted on the calendar. */
  years?: number;
  title: Localized;
  note: Localized;
  /** What the sources say tends to change in the body around this time. */
  body?: BodyChange;
}

/** An average year, so long milestones land on the same calendar date. */
const YEAR = Math.round(365.25 * DAY);

/**
 * Ids are stored in settings.milestonesSeen, so existing ids never change.
 * Notes avoid words that tend to trigger cravings.
 */
export const MILESTONES: Milestone[] = [
  {
    id: "m20",
    afterMs: 20 * MINUTE,
    title: { tr: "20 dakika", en: "20 minutes" },
    note: { tr: "İlk adım atıldı.", en: "The first step is done." },
    body: {
      text: {
        tr: "Kalp atış hızı ve kan basıncı düşmeye başlar; nabız normale dönmeye başlar.",
        en: "Heart rate and blood pressure begin to drop, and your pulse starts returning to normal.",
      },
      sources: ["who", "nhs"],
    },
  },
  {
    id: "h1",
    afterMs: HOUR,
    title: { tr: "1 saat", en: "1 hour" },
    note: {
      tr: "İlk saat geride kaldı. Bir istek gelirse birkaç dakika içinde geçtiğini göreceksin.",
      en: "The first hour is behind you. If an urge comes, you'll see it pass within a few minutes.",
    },
  },
  {
    id: "h8",
    afterMs: 8 * HOUR,
    title: { tr: "8 saat", en: "8 hours" },
    note: { tr: "Yarım gün sayılır.", en: "That's most of a working day." },
    body: {
      text: {
        tr: "Kandaki karbonmonoksit yaklaşık yarıya iner, oksijen düzeyi toparlanmaya başlar.",
        en: "Carbon monoxide in your blood roughly halves, and oxygen levels start to recover.",
      },
      sources: ["nhs"],
    },
  },
  {
    id: "d1",
    afterMs: DAY,
    title: { tr: "İlk 24 saat", en: "First 24 hours" },
    note: {
      tr: "Bir günü geride bıraktın. Bugün kendine küçük bir şey ısmarla.",
      en: "One day behind you. Treat yourself to something small today.",
    },
    body: {
      text: {
        tr: "İlk günlerde huzursuzluk ve odaklanma güçlüğü sık görülür. Bunlar normaldir ve çoğu kişide zamanla azalır.",
        en: "Restlessness and trouble concentrating are common in the first days. They are normal and for most people ease over time.",
      },
      sources: ["cdc"],
    },
  },
  {
    id: "h48",
    afterMs: 2 * DAY,
    title: { tr: "48 saat", en: "48 hours" },
    note: { tr: "İki gün. Her saat biraz daha kolaylaşabilir.", en: "Two days. Each hour can get a little easier." },
    body: {
      text: {
        tr: "Akciğerler mukusu temizlemeye başlar; tat ve koku duyusu iyileşir.",
        en: "Your lungs start clearing out mucus, and your senses of taste and smell improve.",
      },
      sources: ["nhs"],
    },
  },
  {
    id: "d3",
    afterMs: 3 * DAY,
    title: { tr: "3 gün", en: "3 days" },
    note: {
      tr: "İlk günler genelde en yoğun günlerdir. Buraya kadar geldin.",
      en: "The first days are usually the most intense. You've made it this far.",
    },
    body: {
      text: {
        tr: "Bronşlar gevşedikçe nefes almak kolaylaşır, enerjin artmaya başlar.",
        en: "Breathing gets easier as your airways relax, and your energy starts to rise.",
      },
      sources: ["nhs"],
    },
  },
  {
    id: "d5",
    afterMs: 5 * DAY,
    title: { tr: "5 gün", en: "5 days" },
    note: { tr: "Beş gün. Yeni rutinin şekilleniyor.", en: "Five days. Your new routine is taking shape." },
    body: {
      text: {
        tr: "Bırakmanın ilk zamanlarında uyku düzeni bozulabilir. Bu sık görülür ve zamanla düzelir.",
        en: "Sleep can be unsettled when you first quit. This is common and gets better with time.",
      },
      sources: ["cdc"],
    },
  },
  {
    id: "w1",
    afterMs: 7 * DAY,
    title: { tr: "1 hafta", en: "1 week" },
    note: { tr: "Bir haftalık yeni rutinin var artık.", en: "You have a week-old routine now." },
    body: {
      text: {
        tr: "İlk haftalarda gerginlik ve huzursuzluk normaldir. Bırakmaya devam ettikçe yoksunluk belirtileri zamanla azalır.",
        en: "Feeling tense or restless in the first weeks is normal. Withdrawal symptoms fade over time as you keep going.",
      },
      sources: ["cdc"],
    },
  },
  {
    id: "w2",
    afterMs: 14 * DAY,
    title: { tr: "2 hafta", en: "2 weeks" },
    note: { tr: "İki hafta. Günlerin şekli değişmeye başladı.", en: "Two weeks. Your days are starting to change shape." },
    body: {
      text: {
        tr: "2 ile 12. haftalar arasında kan dolaşımı iyileşir ve akciğer işlevi artar.",
        en: "Between weeks 2 and 12, circulation improves and lung function increases.",
      },
      sources: ["who", "nhs"],
    },
  },
  {
    id: "d25",
    afterMs: 25 * DAY,
    title: { tr: "25 gün", en: "25 days" },
    note: { tr: "Bir tedavi süresi kadar zaman geçti.", en: "As long as one full course of treatment." },
  },
  {
    id: "m1",
    afterMs: 30 * DAY,
    title: { tr: "1 ay", en: "1 month" },
    note: { tr: "Bir ay. Biriken tutara bir göz at.", en: "One month. Take a look at the money you've kept." },
    body: {
      text: {
        tr: "1 ile 9. aylar arasında öksürük ve nefes darlığı azalır.",
        en: "Between months 1 and 9, coughing and shortness of breath decrease.",
      },
      sources: ["who"],
    },
  },
  {
    id: "m3",
    afterMs: 91 * DAY,
    title: { tr: "3 ay", en: "3 months" },
    note: { tr: "Üç ay. Bu artık senin yeni normalin.", en: "Three months. This is your new normal." },
    body: {
      text: {
        tr: "3 ile 9. aylar arasında öksürük, hırıltı ve nefes sorunları azalır; akciğer işlevi %10'a kadar artabilir.",
        en: "Between months 3 and 9, coughs, wheezing and breathing problems improve as lung function increases by up to 10%.",
      },
      sources: ["nhs"],
    },
  },
  {
    id: "m6",
    afterMs: 182 * DAY,
    title: { tr: "6 ay", en: "6 months" },
    note: { tr: "Yarım yıl.", en: "Half a year." },
    body: {
      text: {
        tr: "Birkaç aydır bırakmış olan kişilerde kaygı ve depresif duygu düzeyi çoğu zaman bırakmadan öncekinden düşüktür.",
        en: "Once people have been quit for a few months, their anxiety and low mood are often lower than before they quit.",
      },
      sources: ["cdc"],
    },
  },
  {
    id: "y1",
    afterMs: YEAR,
    years: 1,
    title: { tr: "1 yıl", en: "1 year" },
    note: { tr: "Bir yıl. Kendini kutlamayı unutma.", en: "One year. Don't forget to celebrate yourself." },
    body: {
      text: {
        tr: "Koroner kalp hastalığı ve kalp krizi riski, bırakmamış birine göre yaklaşık yarıya iner.",
        en: "The risk of coronary heart disease and heart attack is about half that of someone who hasn't quit.",
      },
      sources: ["who", "nhs"],
    },
  },
  {
    id: "y5",
    afterMs: 5 * YEAR,
    years: 5,
    title: { tr: "5 yıl", en: "5 years" },
    note: { tr: "Beş yıl.", en: "Five years." },
    body: {
      text: {
        tr: "Bıraktıktan 5 ile 15 yıl sonra inme riski hiç içmemiş birininkine iner.",
        en: "Between 5 and 15 years after quitting, stroke risk falls to that of a non-smoker.",
      },
      sources: ["who"],
    },
  },
  {
    id: "y10",
    afterMs: 10 * YEAR,
    years: 10,
    title: { tr: "10 yıl", en: "10 years" },
    note: { tr: "On yıl.", en: "Ten years." },
    body: {
      text: {
        tr: "Akciğer kanseri riski, bırakmamış birine göre yaklaşık yarıya iner. Ağız, boğaz, yemek borusu, mesane, rahim ağzı ve pankreas kanseri riskleri de azalır.",
        en: "Lung cancer risk is about half that of someone who hasn't quit. The risk of cancers of the mouth, throat, oesophagus, bladder, cervix and pancreas also falls.",
      },
      sources: ["who", "nhs"],
    },
  },
  {
    id: "y15",
    afterMs: 15 * YEAR,
    years: 15,
    title: { tr: "15 yıl", en: "15 years" },
    note: { tr: "On beş yıl.", en: "Fifteen years." },
    body: {
      text: {
        tr: "Koroner kalp hastalığı riski hiç içmemiş birininkiyle aynı düzeye iner.",
        en: "The risk of coronary heart disease is the same as a non-smoker's.",
      },
      sources: ["who"],
    },
  },
];

export function reachedMilestones(elapsedMs: number): Milestone[] {
  return MILESTONES.filter((m) => elapsedMs >= m.afterMs);
}

export function nextMilestone(elapsedMs: number): Milestone | null {
  return MILESTONES.find((m) => elapsedMs < m.afterMs) ?? null;
}

/** Short "how long until" text, e.g. "3 gün" / "3 days". */
export function formatRemaining(ms: number, locale: "tr" | "en"): string {
  const unit = (n: number, tr: string, one: string, many: string) => (locale === "tr" ? `${n} ${tr}` : `${n} ${n === 1 ? one : many}`);
  if (ms >= DAY) return unit(Math.ceil(ms / DAY), "gün", "day", "days");
  if (ms >= HOUR) return unit(Math.ceil(ms / HOUR), "saat", "hour", "hours");
  return unit(Math.max(1, Math.ceil(ms / MINUTE)), "dakika", "minute", "minutes");
}

/** When a milestone falls for a given quit moment; yearly ones land on the same calendar date. */
export function milestoneAt(quitAt: number, milestone: Milestone): number {
  if (!milestone.years) return quitAt + milestone.afterMs;
  const date = new Date(quitAt);
  date.setFullYear(date.getFullYear() + milestone.years);
  return date.getTime();
}
