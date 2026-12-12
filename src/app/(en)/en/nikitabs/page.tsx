import { PlanTable } from "@/components/panel/PlanEditor";
import { Sources } from "@/components/Sources";
import { OFFICIAL_STAGES } from "@/lib/plan";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "nikitabs", {
  title: "About Nikitabs",
  description:
    "A summary of the Nikitabs (cytisine 1.5 mg) patient leaflet: the schedule, daily upper limits, who should not take it, interactions, side effects and missed doses.",
});

const SOURCES = [
  {
    title: "Nikitabs 1.5 mg film-coated tablet, Patient Leaflet (in Turkish)",
    href: "https://www.nobel.com.tr/cmsfiles/turkey/products/nikitabs-1-5-mg-film-kapli-tablet-medication-guide-1.pdf?v=44",
    note: "approved 22.12.2022",
  },
  {
    title: "Nikitabs 1.5 mg film-coated tablet, Summary of Product Characteristics (in Turkish)",
    href: "https://www.nobel.com.tr/cmsfiles/turkey/products/nikitabs-1-5-mg-film-kapli-tablet-short-product-info-1.pdf?v=42",
    note: "revised 22.12.2022, licence 2022/779",
  },
];

export default function NikitabsPage() {
  return (
    <div className="wrap">
      <div className="page-head stack-sm narrow">
        <p className="eyebrow">About Nikitabs</p>
        <h1>A summary of the patient leaflet</h1>
        <p className="lede">
          This page does not replace the patient leaflet in the box. The leaflet may have been updated; always go by the leaflet in
          your box. This is an English summary of a Turkish leaflet; where they differ, the leaflet is what counts.
        </p>
      </div>

      <article className="prose">
        <div className="notice notice-info">
          <p className="small">
            Nikitabs is a registered trademark of Nobel İlaç. Nefes is an independent, open-source project; it has no connection
            with Nobel İlaç and does not advertise the medicine.
          </p>
        </div>

        <h2>What it is for</h2>
        <p>
          The active substance is cytisine (1.5 mg per tablet). It is used to help adults aged 18 and over quit smoking. Cytisine
          partly binds to the receptors that nicotine binds to, which reduces the effect of nicotine and eases withdrawal symptoms. The
          tablet is swallowed with a glass of water, without chewing or crushing.
        </p>

        <h2>Schedule</h2>
        <PlanTable stages={[...OFFICIAL_STAGES]} />
        <ul>
          <li>The total treatment period is 25 days.</li>
          <li>On days 1–3, a tablet is taken every 2 hours, except during night-time sleep.</li>
          <li>On days 21–25, 1–2 tablets a day are taken, every 6–8 hours.</li>
          <li>Smoking should be reduced from the start of treatment and stopped completely by day 5 at the latest.</li>
          <li>Continuing to smoke during treatment can lead to nicotine poisoning.</li>
          <li>
            If the urge to smoke has not decreased in the first 3 days, treatment is stopped; a new attempt is made 2–3 months later at
            the earliest.
          </li>
        </ul>

        <h2>Who should not take it</h2>
        <ul>
          <li>People allergic to cytisine or to any of the other ingredients of the tablet</li>
          <li>People who have recently had a heart attack or a stroke</li>
          <li>People with unstable angina (heart-related chest pain) or a heart rhythm disorder</li>
          <li>People who are pregnant or breastfeeding</li>
        </ul>
        <p>
          It is not recommended under 18, over 65, or with liver or kidney failure, because there is not enough data.
        </p>

        <h2>Things to be careful about</h2>
        <p>
          If you have heart disease, high blood pressure, vascular disease, hyperthyroidism, a stomach ulcer, reflux, diabetes,
          phaeochromocytoma or schizophrenia, don&apos;t start without talking to your doctor. Quitting smoking can be linked to mood
          changes, depression and anxiety, and rarely to suicidal thoughts; if you have a psychiatric history, tell your doctor. Women
          who could become pregnant should use an effective method of contraception.
        </p>

        <h2>Interactions</h2>
        <ul>
          <li>It should not be used together with tuberculosis medicines.</li>
          <li>
            Quitting smoking can raise the blood levels of some medicines (such as theophylline, tacrine, clozapine and ropinirole); a
            dose adjustment may be needed.
          </li>
          <li>It is not known whether it reduces the effect of hormonal contraceptives; an additional barrier method is recommended.</li>
          <li>Tell your doctor or pharmacist about the other medicines you take.</li>
        </ul>

        <h2>Side effects</h2>
        <p>
          Very common ones include dry mouth, nausea, stomach pain, a bigger appetite, irritability, sleep problems, headache,
          dizziness and palpitations. The full list is in the patient leaflet.
        </p>
        <div className="notice notice-caution">
          <p>
            If there is swelling of the face, lips, tongue or throat, difficulty breathing or swallowing, or a widespread itchy rash,
            stop the medicine and see a doctor or go to an emergency department straight away: <a href="tel:112">112</a>.
          </p>
        </div>
        <p className="small muted">
          In Türkiye, you can report side effects to TÜFAM: www.titck.gov.tr or 0 800 314 00 08.
        </p>

        <h2>Missed dose or too much</h2>
        <p>
          Do not take a double dose to make up for a missed one. Nefes also never suggests a make-up or extra dose when you record
          &quot;Not taken&quot;; the next planned time stays the same.
        </p>
        <p>
          Taking too much can cause weakness, nausea, vomiting, palpitations, swings in blood pressure, breathing difficulty, blurred
          vision or seizures. If you suspect this, stop the medicine and contact your doctor or pharmacist; in an emergency, 112.
        </p>

        <h2>Storage</h2>
        <p>Store below 25°C, in the original package, out of the sight and reach of children.</p>

        <hr className="rule" />
        <Sources items={SOURCES} verified="12 December 2026" locale="en" />
      </article>
    </div>
  );
}
