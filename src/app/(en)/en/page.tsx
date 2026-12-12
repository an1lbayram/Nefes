import Link from "next/link";
import { pageMetadata, siteText, SITE } from "@/lib/site";

const description = siteText("en").description;

export const metadata = pageMetadata("en", "home", { description });

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Nefes",
  url: `${SITE.url}/en`,
  applicationCategory: "HealthApplication",
  operatingSystem: "Web",
  inLanguage: "en",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
  description,
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">Free · Open source · No sign-up</p>
          <h1>Track your Nikitabs treatment step by step.</h1>
          <p className="lede">
            Nefes helps you record your tablets within the limits in the patient leaflet, see the next planned time and follow the
            days since your new start. Your information stays on your own device.
          </p>
          <div className="row">
            <Link href="/en/panel" className="btn btn-primary btn-large">
              Start tracking
            </Link>
            <Link href="/en/crisis" className="btn btn-large">
              I&apos;m struggling right now
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="visually-hidden">What&apos;s included</h2>
          <ul className="feature-list">
            <li>
              <h3>Tablet tracking tied to the leaflet</h3>
              <p className="muted">
                When you record the day&apos;s first tablet, the plan is built from that time. The daily upper limit cannot be
                exceeded, and no make-up or double dose is ever suggested for a missed tablet.
              </p>
            </li>
            <li>
              <h3>Reminders even when the page is closed</h3>
              <p className="muted">
                If you allow it, a notification arrives at the planned time. The text is neutral and does not say on the lock screen
                what it is for.
              </p>
            </li>
            <li>
              <h3>Time passed and money kept</h3>
              <p className="muted">
                See the time since the moment you quit and an estimate of the money kept, worked out from your own figures.
              </p>
            </li>
            <li>
              <h3>Help for hard moments in one tap</h3>
              <p className="muted">
                A five-minute delay, a breathing exercise and free support lines such as ALO 171 on one page. Log an urge with one tap
                and you&apos;ll see your hardest hours and most common triggers.
              </p>
            </li>
            <li>
              <h3>Milestones</h3>
              <p className="muted">
                From the first 20 minutes to year 15, changes that may happen in your body, on small cards with WHO, NHS and CDC sources.
              </p>
            </li>
            <li>
              <h3>Share card</h3>
              <p className="muted">
                Share the day you&apos;ve reached as an image. The card shows only the time and the milestone; no health or medication
                details.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap narrow stack">
          <h2>What you should know</h2>
          <div className="notice notice-info">
            <p>
              Nefes is a tracking tool and does not recommend treatment. The plan follows the upper limits in the Nikitabs patient
              leaflet (22.12.2022); if your doctor or pharmacist gave you a different plan, you can enter it within those limits.
            </p>
          </div>
          <p className="muted">
            According to the patient leaflet, smoking should be reduced from the start of treatment and stopped completely by day 5 at
            the latest. For details, see the <Link href="/en/nikitabs">Nikitabs information page</Link>; for free state support in
            Türkiye, see the <Link href="/en/support">official support page</Link>.
          </p>
          <p className="muted">
            You don&apos;t open an account and you aren&apos;t asked for your name. Records are kept in your browser&apos;s local
            storage, and you can export or delete them at any time. <Link href="/en/privacy">Privacy details</Link>.
          </p>
          <p className="small faint">
            Nikitabs is sold in Türkiye, and the official sources linked on this site are mostly in Turkish.
          </p>
        </div>
      </section>
    </>
  );
}
