import Link from "next/link";
import { pageMetadata, SITE } from "@/lib/site";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";

export const metadata = pageMetadata("en", "privacy", {
  title: "Privacy and KVKK",
  description: "What data Nefes keeps and where, what it doesn't keep, and how to delete your data.",
});

export default function PrivacyPage() {
  return (
    <div className="wrap">
      <div className="page-head stack-sm narrow">
        <p className="eyebrow">Privacy</p>
        <h1>Your data stays with you</h1>
        <p className="lede">Nefes has no accounts. You are not asked for your name, email or phone number.</p>
      </div>

      <article className="prose">
        <h2>What is kept on your device</h2>
        <p>
          Your treatment start date, quit date, average number per day and pack price, your tablet plan, your tablet records, your
          hard-moments log (the time of an urge, how strong it was and the trigger you chose), your reasons for quitting and your
          appointment notes are kept only in this browser&apos;s local
          storage (localStorage). This data is not sent to the Nefes server. Your cookie choice is kept in the same place.
        </p>
        <p>
          The share card is also drawn in your browser; the image is not uploaded to a server. If you choose to share it, your
          device&apos;s share menu opens and you decide who to share the image with. The card contains no health or medication details;
          the money kept is added only if you tick it.
        </p>

        <h2>If reminders are on</h2>
        <p>
          If you turn on notifications, your browser&apos;s notification address (push subscription) and the times of upcoming reminders
          are sent to Vercel&apos;s queue service so that the notification arrives on time. The notification address is stored
          encrypted, and the message is deleted after 7 days at most. This record contains no tablet count, health information or
          anything that shows who you are. When you turn notifications off or delete your data, the subscription is cancelled and queued
          reminders are not delivered.
        </p>

        <h2 id="cerezler">Cookies and your choices</h2>
        <p>Nefes uses no cookies, shows no ads and does not follow you on other sites. What is kept in your browser falls into two groups:</p>
        <ul>
          <li>
            <strong>Required, always on:</strong> your tablet records, hard-moments log and plan, your cookie choice, the page cache
            that lets the site open offline and, if you turn on reminders, the notification subscription. The site cannot work
            without these.
          </li>
          <li>
            <strong>Visit statistics, optional:</strong> Vercel Web Analytics and Speed Insights, to understand how the site is used and
            how fast it opens. These tools use no cookies; they record aggregate information such as the page address, browser type and
            country. Your tablet records, hard-moments log, reasons, notes, dates or any health information are not sent to these tools. They are not
            loaded unless you allow them.
          </li>
        </ul>
        <p>
          Your choice is kept for 12 months, then you are asked again. You can change it at any time; when you withdraw permission,
          statistics stop being sent straight away.
        </p>
        <p>
          <CookieSettingsButton className="btn">Open cookie preferences</CookieSettingsButton>
        </p>

        <h2>Exporting and deleting your data</h2>
        <p>
          On the <Link href="/en/panel/settings#veri">Settings</Link> page you can download all your data as a JSON file, import it on
          another device or delete it completely. Clearing your browser&apos;s site data also deletes the records.
        </p>

        <h2>KVKK</h2>
        <p>
          KVKK is Türkiye&apos;s Personal Data Protection Law. Nefes does not collect or process personal data on its own server; your
          health information does not leave your device. The notification address used for reminders is processed only for that
          purpose and only for the period described above. For any issue or request, you can{" "}
          <a href={`${SITE.repo}/issues`} rel="noopener">
            open an issue
          </a>{" "}
          in the project repository.
        </p>

        <h2>Health notice</h2>
        <p>
          Nefes is not a health service or a medical device; it does not replace a doctor, a pharmacist or the patient leaflet. Always
          talk to your doctor or pharmacist before changing a dose. In an emergency, call 112.
        </p>
      </article>
    </div>
  );
}
