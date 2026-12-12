import Link from "next/link";
import { Sources } from "@/components/Sources";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "guide", {
  title: "Guide",
  description:
    "A short, sourced guide to quitting smoking: the first days, withdrawal symptoms, triggers, sleep, food, activity, stress and social support.",
});

const SOURCES = [
  { title: "World Health Organization: Health benefits of smoking cessation", href: "https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation" },
  { title: "CDC: 7 common withdrawal symptoms", href: "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/7-common-withdrawal-symptoms/", note: "last reviewed 27.09.2024" },
  {
    title: "NHS: Understand your smoking triggers and cravings",
    href: "https://www.nhs.uk/better-health/quit-smoking/staying-smoke-free/understand-your-smoking-triggers-and-cravings/",
    note: "last updated 24.11.2026",
  },
  { title: "Nikitabs patient leaflet (22.12.2022, in Turkish)", href: "https://www.nobel.com.tr/cmsfiles/turkey/products/nikitabs-1-5-mg-film-kapli-tablet-medication-guide-1.pdf?v=44" },
  { title: "ALO 171: How can I get support? (in Turkish)", href: "https://alo171.saglik.gov.tr/TR-66752/nasil-destek-alabilirim-.html" },
];

export default function GuidePage() {
  return (
    <div className="wrap">
      <div className="page-head stack-sm narrow">
        <p className="eyebrow">Guide</p>
        <h1>Things that help along the way</h1>
        <p className="lede">Short notes with sources. Not every point suits everyone; pick what works for you.</p>
      </div>

      <article className="prose">
        <nav aria-label="On this page" className="card card-sunk">
          <ul className="small">
            <li><a href="#ilk-gunler">The first days</a></li>
            <li><a href="#yoksunluk">Withdrawal symptoms</a></li>
            <li><a href="#tetikleyiciler">Triggers and habits</a></li>
            <li><a href="#uyku">Sleep</a></li>
            <li><a href="#beslenme">Food and activity</a></li>
            <li><a href="#stres">Stress</a></li>
            <li><a href="#destek">Social support</a></li>
            <li><a href="#kalicilik">In the long run</a></li>
          </ul>
        </nav>

        <h2 id="ilk-gunler">The first days</h2>
        <p>
          The Nikitabs patient leaflet asks you to reduce smoking from the start of treatment and stop completely by day 5 at the latest.
          Before your quit day, it helps to remove lighters, ashtrays and leftover packs from home, choose a day that isn&apos;t too busy
          and let the people close to you know.
        </p>
        <p>
          Changes begin in the body within the first hours after quitting: according to the World Health Organization, heart rate and
          blood pressure drop within 20 minutes, and the carbon monoxide level in the blood drops to normal within 12 hours. Within 2–12
          weeks circulation and lung function improve, and within 1–9 months coughing and shortness of breath decrease.
        </p>

        <h2 id="yoksunluk">Withdrawal symptoms</h2>
        <p>
          Urges, restlessness, irritability, trouble concentrating, sleep problems, a bigger appetite and anxiety or sadness are common.
          According to the CDC, these symptoms ease the longer you stay smoke-free; restlessness is usually strongest in the first days or
          weeks.
        </p>
        <ul>
          <li>It helps to remember that these symptoms are your body getting used to life without nicotine.</li>
          <li>If you can, go easy on tasks that need focus in the first days.</li>
          <li>
            If your mood doesn&apos;t improve within a few weeks, or becomes very hard, talk to a health professional. The patient
            leaflet notes that quitting smoking can rarely be linked to serious mood changes.
          </li>
        </ul>
        <p className="small muted">
          Some side effects may also come from Nikitabs (such as dry mouth, nausea or sleep problems). If you&apos;re not sure which is
          which, ask your pharmacist. Details are on the <Link href="/en/nikitabs">Nikitabs information page</Link>.
        </p>

        <h2 id="tetikleyiciler">Triggers and habits</h2>
        <p>
          The NHS groups triggers into three kinds: routines (coffee, after meals, breaks, phone calls, waking up), emotions (stress,
          boredom, anger, even happiness) and surroundings (being with someone who smokes, alcohol, the smell of smoke). Cravings usually
          last a few minutes.
        </p>
        <ul>
          <li>Take your breaks at a different time or in a different place; go for a short walk during the break.</li>
          <li>Get up straight after a meal; brush your teeth or chew sugar-free gum.</li>
          <li>Have a short answer ready, such as &quot;No thanks, I&apos;ve quit&quot;.</li>
          <li>Alcohol can be a trigger in the first weeks; if you can, choose a non-alcoholic drink.</li>
          <li>
            Each week, note what made it hard and what worked. The one-tap log on the <Link href="/en/crisis">craving help page</Link>{" "}
            collects this for you.
          </li>
        </ul>

        <h2 id="uyku">Sleep</h2>
        <p>
          Sleep problems are a common effect both of quitting and of the medicine. Cutting down on caffeinated drinks in the afternoon
          and evening, going to bed and getting up at the same time every day, and putting screens away before bed can help. If sleep
          problems last a long time, talk to your doctor.
        </p>

        <h2 id="beslenme">Food and activity</h2>
        <p>
          A bigger appetite is common. Keeping fruit, sliced vegetables and water within reach, eating slowly and adding movement to
          your daily routine can help. Short walks may ease both urges and restlessness. For most people, regular and balanced meals are
          easier to keep up during this time than starting a strict diet.
        </p>

        <h2 id="stres">Stress</h2>
        <p>
          The feeling that smoking relieves stress comes largely from briefly easing withdrawal. In a hard moment, slow breathing (in for
          4 seconds, hold for 5, out over 6), a short walk or a change of surroundings can help. The{" "}
          <Link href="/en/crisis">craving help page</Link> has a step-by-step flow.
        </p>

        <h2 id="destek">Social support</h2>
        <p>
          Asking someone close to you to be there for a message when it gets hard, spending more time with friends who don&apos;t smoke
          and getting professional support all make quitting easier. In Türkiye, ALO 171 is free 24 hours a day, and treatment and
          medicine support at quit-smoking clinics is free. <Link href="/en/support">Official support</Link>.
        </p>

        <h2 id="kalicilik">In the long run</h2>
        <p>
          According to the World Health Organization, after one year the risk of coronary heart disease is about half that of someone
          who keeps smoking. If you slip once, it matters to see it as a moment to learn from rather than the end: note what triggered
          it, go back to your plan and tell your doctor or pharmacist.
        </p>
        <p className="small muted">
          Products such as e-cigarettes are not recommended in this guide as a way to quit. Methods with too little evidence (such as
          some herbal products) are not presented as a sure solution.
        </p>

        <hr className="rule" />
        <Sources items={SOURCES} verified="12 December 2026" locale="en" />
      </article>
    </div>
  );
}
