import { Sources } from "@/components/Sources";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "support", {
  title: "Official support",
  description:
    "Free state support for quitting smoking in Türkiye: ALO 171, quit-smoking clinics, MHRS appointments, family doctors and free medicine support.",
});

const SERVICES = [
  {
    title: "ALO 171 Quit Smoking Advice Line",
    body: "When you call 171, advisers trained in quitting smoking answer 24 hours a day, every day. If you wish, you get planned follow-up calls for a year, and help with referral to a clinic and booking an appointment.",
    how: "Call 171 from a phone. The call is free. The line works in Turkish.",
    action: { label: "Call 171", href: "tel:171" },
  },
  {
    title: "Quit-smoking clinics",
    body: "Found in hospitals, Healthy Life Centres and Family Health Centres. The treatment given at the clinic and the medicine support provided are free. As of July 2026, about 1,600 clinics were announced.",
    how: "Book through MHRS (website or mobile app) or by calling 182. ALO 171 can also refer you.",
    action: { label: "Call 182", href: "tel:182" },
  },
  {
    title: "Family doctor",
    body: "After a regulation change in October 2025, family doctors who complete the required training can offer quit-smoking clinic services in their own practice.",
    how: "Ask your family doctor whether they offer this service.",
  },
  {
    title: "Free medicine support",
    body: "A Presidential Decision announced in July 2026 said that free medicine and medical support would be provided to 1 million more people, whether or not they have social security cover.",
    how: "Applications go through quit-smoking clinics and ALO 171. The doctor decides which medicine is given.",
  },
  {
    title: "Online service and adolescent clinics",
    body: "It was announced that an online quit-smoking service started in February 2026 for people who can't go to hospital regularly, and that separate clinics for ages 12–18 opened from June 2026.",
    how: "Ask ALO 171 for the current way to apply.",
  },
];

const SOURCES = [
  { title: "ALO 171: How can I get support? (in Turkish)", href: "https://alo171.saglik.gov.tr/TR-66752/nasil-destek-alabilirim-.html", note: "Ministry of Health, 21.06.2023" },
  {
    title: "Anadolu Agency: ALO 171 follows up for a year (in Turkish)",
    href: "https://www.aa.com.tr/tr/saglik/alo-171-sigarayi-birakmak-isteyenleri-bir-yil-boyunca-yakindan-takip-ediyor/3826523",
    note: "11.02.2026",
  },
  {
    title: "Türkgün: Online quit-smoking service (in Turkish)",
    href: "https://www.turkgun.com/gundem/hastaneye-gitmeye-gerek-kalmadi-online-sigara-birakma-hizmeti-resmen-basladi/356930",
    note: "09.02.2026",
  },
  {
    title: "NTV: New quit-smoking service from the Ministry of Health (in Turkish)",
    href: "https://www.ntv.com.tr/turkiye/saglik-bakanligindan-yeni-sigara-birakma-hizmeti-1733172",
    note: "16.07.2026",
  },
  {
    title: "Türkiye Gazetesi: Quit-smoking clinics in family health centres (in Turkish)",
    href: "https://www.turkiyegazetesi.com.tr/gundem/aile-sagligi-merkezlerinde-yeni-donem-sigara-birakma-poliklinikleri-acilacak-1153207",
    note: "16.10.2025",
  },
  {
    title: "Bursa Hakimiyet/AA: Free medicine support for 1 million more people (in Turkish)",
    href: "https://www.bursahakimiyet.com.tr/gundem/sigarayi-birakma-tedavisinde-1-milyon-vatandasa-daha-ilac-ve-tibbi-destek-ucretsiz-1663031",
    note: "04.07.2026",
  },
];

export default function OfficialSupportPage() {
  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">Official support</p>
        <h1>Free state support</h1>
        <p className="lede">Services from the Turkish Ministry of Health for people who want to quit smoking in Türkiye.</p>
      </div>

      <div className="stack">
        {SERVICES.map((s) => (
          <section key={s.title} className="card stack-sm">
            <h2 style={{ fontSize: "var(--step-2)" }}>{s.title}</h2>
            <p className="muted">{s.body}</p>
            <p className="small">
              <strong>How:</strong> {s.how}
            </p>
            {s.action && (
              <p>
                <a className="btn" href={s.action.href}>
                  {s.action.label}
                </a>
              </p>
            )}
          </section>
        ))}

        <div className="notice notice-info">
          <p className="small">
            This information may change. The news sources are secondary sources reporting Ministry announcements. Before you apply, you
            can check the current situation with ALO 171. Not yet verified: whether cytisine (Nikitabs) is on the free medicine list,
            and the exact address for online applications.
          </p>
        </div>

        <Sources items={SOURCES} verified="12 December 2026" locale="en" />
      </div>
    </div>
  );
}
