import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/config/site";
import { servicePages } from "@/config/services";
import { getChrome } from "@/lib/chrome";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import SectionDivider from "@/components/SectionDivider";
import Reveal from "@/components/Reveal";
import { ArrowIcon } from "@/components/WorkParts";
import { ServiceIcon } from "@/components/ServiceIcons";
import JsonLd from "@/components/JsonLd";
import { pageSchema, breadcrumbNode } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

const CONTAINER = "mx-auto max-w-site px-6 md:px-10";
const SECTION = "py-20 md:py-28";
const LABEL =
  "text-xs font-semibold uppercase tracking-[0.16em] text-primary rtl:tracking-normal";
const CARD = "motion-soft rounded-2xl border border-line bg-surface p-6";

export function generateStaticParams() {
  const params = [];

  for (let i = 0; i < routing.locales.length; i++) {
    params.push({ locale: routing.locales[i] });
  }

  return params;
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale, namespace: "About" });

  return buildMetadata({
    locale: locale,
    path: "/about",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function AboutPage({ params }) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("About");
  const n = await getTranslations("Nav");
  const x = await getTranslations("Extra");
  const chrome = await getChrome("/" + locale);
  const roles = t.raw("founderRoles");
  const names = t.raw("founderNames");

  const story = [];
  const storyItems = t.raw("story");
  for (let i = 0; i < storyItems.length; i++) {
    story.push(
      <p key={i} className="motion-soft text-pretty text-lg leading-relaxed text-muted">
        {storyItems[i]}
      </p>,
    );
  }

  const principles = [];
  const principleItems = t.raw("principles");
  for (let i = 0; i < principleItems.length; i++) {
    principles.push(
      <li key={principleItems[i].title} className={CARD}>
        <h3 className="text-lg font-semibold">{principleItems[i].title}</h3>
        <p className="mt-3 text-pretty leading-relaxed text-muted">{principleItems[i].text}</p>
      </li>,
    );
  }

  const founders = [];
  for (let i = 0; i < siteConfig.founders.length; i++) {
    founders.push(
      <li key={siteConfig.founders[i].name} className={CARD}>
        <h3 className="text-xl font-semibold">
          {names[i] || siteConfig.founders[i].name}
        </h3>
        <p className="mt-2 text-muted">{roles[i] || siteConfig.founders[i].role}</p>
      </li>,
    );
  }

  const services = [];
  for (let i = 0; i < servicePages.length; i++) {
    services.push(
      <li key={servicePages[i].slug} className="motion-soft">
        <Link
          href={"/services/" + servicePages[i].slug}
          className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-primary"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-primary">
            <ServiceIcon name={servicePages[i].icon} />
          </span>
          <span>
            <span className="block text-lg font-semibold">
              {n("service" + servicePages[i].index + "Title")}
            </span>
            <span className="mt-1 block text-pretty text-sm leading-relaxed text-muted">
              {n("service" + servicePages[i].index + "Text")}
            </span>
          </span>
        </Link>
      </li>,
    );
  }

  return (
    <>
      <JsonLd
        data={pageSchema({
          locale: locale,
          path: "/about",
          type: "AboutPage",
          name: t("metaTitle"),
          description: t("metaDescription"),
          extraNodes: [
            breadcrumbNode(locale, [
              { name: n("home"), path: "/" },
              { name: x("about"), path: "/about" },
            ]),
          ],
        })}
      />
      <Navbar {...chrome.navbar} />
      <main>
        <section className="pb-16 pt-32 md:pb-24 md:pt-40">
          <div className={CONTAINER}>
            <p className={LABEL}>{t("eyebrow")}</p>
            <h1 className="mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight rtl:leading-[1.3] rtl:tracking-normal md:text-6xl">
              {t("h1")}
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted md:text-xl">
              {t("lead")}
            </p>
          </div>
        </section>

        <SectionDivider />

        <section className={SECTION}>
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("eyebrow")} title={t("storyTitle")} />
            <Reveal className="mt-10">
              <div className="grid max-w-3xl gap-5">{story}</div>
            </Reveal>
          </div>
        </section>

        <section className="pb-20 md:pb-28">
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("principlesEyebrow")} title={t("principlesTitle")} />
            <Reveal className="mt-14">
              <ul className="grid gap-4 md:grid-cols-3">{principles}</ul>
            </Reveal>
          </div>
        </section>

        <SectionDivider />

        <section className={SECTION}>
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("foundersEyebrow")} title={t("foundersTitle")} />
            <Reveal className="mt-14">
              <ul className="grid gap-4 md:grid-cols-2">{founders}</ul>
            </Reveal>
          </div>
        </section>

        <section className="pb-20 md:pb-28">
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("servicesEyebrow")} title={t("servicesTitle")} />
            <Reveal className="mt-14">
              <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{services}</ul>
            </Reveal>
          </div>
        </section>

        <section className="pb-24 md:pb-32">
          <div className={CONTAINER}>
            <Reveal>
              <div className="motion-hide flex flex-col items-start gap-6 rounded-3xl bg-primary p-8 text-onprimary md:flex-row md:items-center md:justify-between md:p-12">
                <div className="max-w-xl">
                  <h2 className="text-3xl font-semibold tracking-tight rtl:tracking-normal md:text-4xl">
                    {t("ctaTitle")}
                  </h2>
                  <p className="mt-3 text-pretty leading-relaxed opacity-90">{t("ctaText")}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/contact"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-canvas px-6 py-3 text-sm font-semibold text-content transition-opacity hover:opacity-90"
                  >
                    {t("ctaButton")}
                    <ArrowIcon />
                  </Link>
                  <Link
                    href="/work"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-onprimary/50 px-6 py-3 text-sm font-semibold text-onprimary transition-colors hover:border-onprimary hover:bg-onprimary/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-onprimary"
                  >
                    {t("ctaSecondary")}
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer {...chrome.footer} />
    </>
  );
}
