import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/lib/siteConfig";
import { faqJsonLd } from "@/lib/structuredData";
import IntakeDocumentUploadForm from "./IntakeDocumentUploadForm";

export type ResourceKey = "HomeStudy" | "Intake" | "ExpandedFaq" | "StaffTraining" | "Cancellation";
type Section = { title: string; body: string; items?: string[] };
type Faq = { question: string; answer: string };

export const resourcePaths: Record<ResourceKey, string> = {
  HomeStudy: "/safe-home-study",
  Intake: "/intake",
  ExpandedFaq: "/faq",
  StaffTraining: "/staff-training",
  Cancellation: "/cancellation-policy",
};

export async function resourceMetadata(locale: string, key: ResourceKey): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: key });
  const path = resourcePaths[key];
  const localized = (l: string) => l === routing.defaultLocale ? path : "/" + l + path;
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: localized(locale),
      languages: Object.fromEntries(routing.locales.map(l => [l, localized(l)])),
    },
  };
}

const officialSources: Partial<Record<ResourceKey, { name: string; url: string }[]>> = {
  HomeStudy: [
    { name: "Consortium for Children — SAFE", url: "https://www.safehomestudy.org/about-us" },
    { name: "Florida Statutes § 63.092", url: "https://www.flsenate.gov/Laws/Statutes/2026/63.092" },
    { name: "Florida Administrative Code 65C-16.005", url: "https://flrules.org/gateway/RuleNo.asp?id=65C-16.005" },
    { name: "Adopt Florida", url: "https://www.adoptflorida.org/considering-adoption/road-to-adoption" },
    { name: "Fourth Judicial Circuit", url: "https://www.jud4.org/contact-information-for-programs-and-services" },
  ],
  StaffTraining: [
    { name: "Florida Clearinghouse on Supervised Visitation (FSU)", url: "https://itrs.csw.fsu.edu/clearinghouse-supervised-visitation" },
    { name: "Florida Statutes § 753.03", url: "https://www.flsenate.gov/Laws/Statutes/2026/753.03" },
    { name: "Supervised Visitation Network — Standards", url: "https://www.svnworldwide.org/svn-standards" },
    { name: "Consortium for Children — SAFE Training", url: "https://www.safehomestudy.org/training/course-descriptions" },
  ],
};

export default async function FamilyResourcePage({ locale, resource }: { locale: string; resource: ResourceKey }) {
  setRequestLocale(locale);
  const t = await getTranslations(resource);
  const labels = await getTranslations("ResourceLabels");
  const originalFaq = await getTranslations("Faqs");
  const sections = t.raw("sections") as Section[];
  const faqs: Faq[] = resource === "ExpandedFaq"
    ? [...(originalFaq.raw("items") as Faq[]), ...(t.raw("items") as Faq[])]
    : [];
  const sources = officialSources[resource];
  const phoneHref = "tel:+1" + siteConfig.phone.replace(/\D/g, "");
  const mailHref = "mailto:" + siteConfig.email;
  return (
    <div>
      <section className="bg-sunrise text-white">
        <div className="container-page py-16 sm:py-24">
          <p className="section-label text-dawn-300">{t("eyebrow")}</p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold leading-tight sm:text-5xl">{t("title")}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/95">{t("intro")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {resource !== "Intake" ? (
              <Link href="/intake" className="btn-primary">{labels("startIntake")}</Link>
            ) : siteConfig.googleCalendarBookingUrl ? (
              <a href={siteConfig.googleCalendarBookingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {labels("bookVirtual")}
              </a>
            ) : (
              <a href={phoneHref} className="btn-primary">{labels("callTeam")}</a>
            )}
            {resource === "Intake" ? (
              <a href={phoneHref} className="btn-secondary">{siteConfig.phone}</a>
            ) : (
              <a href={phoneHref} className="btn-secondary">{labels("callTeam")}</a>
            )}
          </div>
        </div>
      </section>
      <div className="container-page py-12 sm:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-8">
            {resource === "HomeStudy" && (
              <div className="rounded-2xl border border-dawn-300 bg-dawn-50 p-5 text-sm text-harbor-900 leading-relaxed" role="note">
                {t("availability")}
              </div>
            )}
            {sections.map((section, index) => (
              <section key={section.title} id={"section-" + (index + 1)} className="rounded-2xl border border-harbor-100 bg-white p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold text-harbor-900">{section.title}</h2>
                <p className="mt-3 leading-relaxed text-harbor-700">{section.body}</p>
                {section.items && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-harbor-700 marker:text-dawn-600">
                    {section.items.map(item => <li key={item}>{item}</li>)}
                  </ul>
                )}
                {resource === "Intake" && index === 0 && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a href={phoneHref} className="btn-primary">{labels("callTeam")}</a>
                    <a href={mailHref} className="btn-secondary">{labels("contactTeam")}</a>
                  </div>
                )}
              </section>
            ))}
            {resource === "Intake" && <IntakeDocumentUploadForm />}
            {faqs.length > 0 && (
              <section className="space-y-3">
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)).replace(/</g, "\\u003c") }} />
                {faqs.map(faq => (
                  <details key={faq.question} className="group rounded-xl border border-harbor-100 bg-white p-5">
                    <summary className="cursor-pointer font-semibold text-harbor-900 focus-visible:outline-dawn-600">{faq.question}</summary>
                    <p className="mt-3 leading-relaxed text-harbor-700">{faq.answer}</p>
                  </details>
                ))}
              </section>
            )}
            {sources && (
              <section className="rounded-2xl bg-harbor-50 p-6">
                <h2 className="font-display text-xl font-bold text-harbor-900">{labels("officialResources")}</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {sources.map(source => <li key={source.url}><a className="font-semibold text-harbor-800 underline underline-offset-4 hover:text-dawn-800" href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a></li>)}
                </ul>
              </section>
            )}
          </div>
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-harbor-50 p-6">
              <h2 className="font-display text-xl font-bold text-harbor-900">{labels("nextSteps")}</h2>
              <ul className="mt-4 space-y-4 text-sm font-semibold text-harbor-800">
                {(["HomeStudy", "Intake", "ExpandedFaq", "StaffTraining", "Cancellation"] as ResourceKey[]).filter(k => k !== resource).map(k => (
                  <li key={k}><Link className="underline underline-offset-4 hover:text-dawn-800" href={resourcePaths[k]}>{labels(k)}</Link></li>
                ))}
                <li><Link className="underline underline-offset-4 hover:text-dawn-800" href="/booking">{labels("booking")}</Link></li>
              </ul>
            </div>
            <div className="rounded-2xl border border-harbor-100 p-6">
              <h2 className="font-display text-xl font-bold text-harbor-900">{labels("contactTeam")}</h2>
              <p className="mt-3 text-sm text-harbor-700">{labels("contactSafety")}</p>
              <a href={phoneHref} className="mt-4 block text-2xl font-bold text-harbor-900 underline">{siteConfig.phone}</a>
              <a href={mailHref} className="mt-2 block break-all text-sm text-harbor-800 underline">{siteConfig.email}</a>
            </div>
          </aside>
        </div>
        <p className="mt-8 text-sm text-harbor-700">{t("notice")}</p>
      </div>
    </div>
  );
}
