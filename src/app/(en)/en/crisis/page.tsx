import Link from "next/link";
import { CravingLogger } from "@/components/cravings/CravingLogger";
import { ReasonsCard } from "@/components/reasons/ReasonsCard";
import { Breathing } from "@/components/crisis/Breathing";
import { DelayTimer } from "@/components/crisis/DelayTimer";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "crisis", {
  title: "Craving help",
  description:
    "Step by step when an urge comes: a five-minute delay, a breathing exercise, logging the moment in one tap and free support lines.",
});

export default function CrisisPage() {
  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">Hard moment</p>
        <h1>If you&apos;re struggling right now</h1>
        <p className="lede">This feeling will pass. Try the steps below in order; you don&apos;t have to do all of them.</p>
      </div>

      <div className="stack-lg">
        <ReasonsCard />

        <section className="card" aria-labelledby="k-bekle">
          <h2 id="k-bekle" className="visually-hidden">
            Wait five minutes
          </h2>
          <DelayTimer />
        </section>

        <CravingLogger />

        <section className="card" aria-labelledby="k-nefes">
          <h2 id="k-nefes" style={{ fontSize: "var(--step-2)", textAlign: "center" }}>
            Slow your breathing
          </h2>
          <Breathing />
        </section>

        <section aria-labelledby="k-adimlar" className="stack">
          <h2 id="k-adimlar" style={{ fontSize: "var(--step-2)" }}>
            Then choose one of these
          </h2>
          <ol className="steps">
            <li>
              <h3>Drink a glass of water</h3>
              <p className="muted">In slow sips. It keeps your mouth and hands busy.</p>
            </li>
            <li>
              <h3>Change your surroundings</h3>
              <p className="muted">Leave the room, open a window, step away for a few minutes from where the urge came.</p>
            </li>
            <li>
              <h3>Take a short walk</h3>
              <p className="muted">A five-to-ten-minute walk, going up and down the stairs, or a little stretching.</p>
            </li>
            <li>
              <h3>Keep your mouth and hands busy</h3>
              <p className="muted">
                Sugar-free gum, a carrot or a cucumber; a pen or a stress ball in your hand, or a short game on your phone.
              </p>
            </li>
            <li>
              <h3>Turn your attention elsewhere</h3>
              <p className="muted">Text someone, put on a song, wash the dishes. Choose something small you can do right away.</p>
            </li>
            <li>
              <h3>Note the trigger</h3>
              <p className="muted">
                What brought the urge on? Coffee, stress, a certain time, a certain person… The log above shows your hardest hours and
                most common triggers on the Progress page; knowing them helps you be ready next time.
              </p>
            </li>
            <li>
              <h3>Call someone</h3>
              <p className="muted">
                A short message or call to someone who is with you through this. If you want professional support in Türkiye, ALO 171 is
                free 24 hours a day, every day (in Turkish).
              </p>
            </li>
          </ol>
        </section>

        <section className="card stack" aria-labelledby="k-destek">
          <h2 id="k-destek" style={{ fontSize: "var(--step-2)" }}>
            Free support
          </h2>
          <div className="grid grid-2">
            <a className="btn btn-primary btn-large" href="tel:171">
              Call ALO 171
            </a>
            <a className="btn btn-large" href="tel:112">
              Emergency: 112
            </a>
          </div>
          <p className="small muted">
            The ALO 171 Quit Smoking Advice Line is free. You can book an appointment at a quit-smoking clinic through MHRS or by
            calling 182. Details are on the <Link href="/en/support">official support page</Link>.
          </p>
          <p className="small muted">
            If there is chest pain, shortness of breath, fainting or thoughts of harming yourself, call 112 without waiting.
          </p>
        </section>

        <p className="small faint">
          Having one cigarette doesn&apos;t mean it&apos;s all over. Go back to your plan without blaming yourself and tell your doctor
          or pharmacist what happened; smoking while taking the tablets can lead to too much nicotine.
        </p>
      </div>
    </div>
  );
}
