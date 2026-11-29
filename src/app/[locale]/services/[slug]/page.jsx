import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { servicePages, getServicePage } from "@/config/services";
import { getChrome } from "@/lib/chrome";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import SectionDivider from "@/components/SectionDivider";
import Reveal from "@/components/Reveal";
import { ArrowIcon } from "@/components/WorkParts";
import { ServiceIcon } from "@/components/ServiceIcons";
import JsonLd from "@/components/JsonLd";
import { servicePageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

const CONTAINER = "mx-auto max-w-site px-6 md:px-10";
const SECTION = "py-20 md:py-28";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-onprimary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const BTN_OUTLINE =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold text-content transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const LABEL =
  "text-xs font-semibold uppercase tracking-[0.16em] text-primary rtl:tracking-normal";
const CARD = "motion-soft rounded-2xl border border-line bg-surface p-6";

function findProject(items, slug) {
  for (let i = 0; i < items.length; i++) {
    if (items[i].slug === slug) {
      return items[i];
    }
  }
  return null;
}

export function generateStaticParams() {
  const params = [];
  for (let i = 0; i < routing.locales.length; i++) {
    for (let j = 0; j < servicePages.length; j++) {
      params.push({ locale: routing.locales[i], slug: servicePages[j].slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const service = getServicePage(slug);

  if (!service) {
    return {};
  }

  const t = await getTranslations({ locale: locale, namespace: "ServicePages" });
  const content = t.raw("items." + slug);

  return buildMetadata({
    locale: locale,
    path: "/services/" + slug,
    title: content.metaTitle,
    description: content.metaDescription,
  });
}

export default async function ServicePage({ params }) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const service = getServicePage(slug);

  if (!service) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("ServicePages");
  const n = await getTranslations("Nav");
  const w = await getTranslations("Work");
  const content = t.raw("items." + slug);
  const chrome = await getChrome("/" + locale);
  const serviceName = n("service" + service.index + "Title");
  const projects = w.raw("projects");

  const deliver = [];
  for (let i = 0; i < content.deliver.length; i++) {
    deliver.push(
      <li key={content.deliver[i].title} className={CARD}>
        <h3 className="text-lg font-semibold">{content.deliver[i].title}</h3>
        <p className="mt-3 text-pretty leading-relaxed text-muted">
          {content.deliver[i].text}
        </p>
      </li>,
    );
  }

  const audience = [];
  for (let i = 0; i < content.audience.length; i++) {
    audience.push(
      <li key={content.audience[i]} className="motion-soft flex items-start gap-3">
        <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-3 w-3"
          >
            <path d="M5 12l5 5 9-10" />
          </svg>
        </span>
        <span className="text-pretty leading-relaxed text-muted">{content.audience[i]}</span>
      </li>,
    );
  }

  const tech = [];
  for (let i = 0; i < content.tech.length; i++) {
    tech.push(
      <li
        key={content.tech[i]}
        className="motion-soft rounded-full border border-line px-3 py-1.5 text-sm text-muted"
      >
        {content.tech[i]}
      </li>,
    );
  }

  const steps = [];
  for (let i = 0; i < content.process.length; i++) {
    steps.push(
      <li key={content.process[i].title} className={CARD}>
        <p className={LABEL}>
          {t("ui.stepLabel")} {i + 1}
        </p>
        <h3 className="mt-3 text-lg font-semibold">{content.process[i].title}</h3>
        <p className="mt-3 text-pretty leading-relaxed text-muted">
          {content.process[i].text}
        </p>
      </li>,
    );
  }

  const related = [];
  for (let i = 0; i < service.related.length; i++) {
    const project = findProject(projects, service.related[i]);
    if (!project) {
      continue;
    }
    related.push(
      <li key={project.slug} className="motion-soft">
        <Link
          href={"/work/" + project.slug}
          className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-primary"
        >
          <p className={LABEL}>{project.category}</p>
          <h3 className="mt-3 text-xl font-semibold">{project.name}</h3>
          <p className="mt-3 grow text-pretty leading-relaxed text-muted">{project.summary}</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            {t("ui.viewCase")}
            <ArrowIcon className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </span>
        </Link>
      </li>,
    );
  }

  const faq = [];
  for (let i = 0; i < content.faq.length; i++) {
    faq.push(
      <details
        key={content.faq[i].q}
        className="group motion-soft rounded-2xl border border-line bg-surface p-5 transition-colors open:border-primary/40"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
          <h3 className="text-lg font-semibold">{content.faq[i].q}</h3>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </summary>
        <p className="mt-3 text-pretty leading-relaxed text-muted">{content.faq[i].a}</p>
      </details>,
    );
  }

  const others = [];
  for (let i = 0; i < servicePages.length; i++) {
    if (servicePages[i].slug === slug) {
      continue;
    }
    others.push(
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
        data={servicePageSchema({
          locale: locale,
          slug: slug,
          name: content.metaTitle,
          serviceName: serviceName,
          serviceType: content.serviceType,
          description: content.metaDescription,
          faq: content.faq,
          breadcrumb: [
            { name: n("home"), path: "/" },
            { name: serviceName, path: "/services/" + slug },
          ],
        })}
      />
      <Navbar {...chrome.navbar} />
      <main>
        <section className="pb-16 pt-32 md:pb-24 md:pt-40">
          <div className={CONTAINER}>
            <Link
              href="/#services"
              className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
            >
              <ArrowIcon className="rotate-180" />
              {t("ui.back")}
            </Link>

            <div className="mt-8 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-primary">
                <ServiceIcon name={service.icon} />
              </span>
              <p className={LABEL}>{serviceName}</p>
            </div>

            <h1 className="mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight rtl:leading-[1.3] rtl:tracking-normal md:text-6xl">
              {content.h1}
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted md:text-xl">
              {content.lead}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className={BTN_PRIMARY}>
                {t("ui.ctaButton")}
                <ArrowIcon />
              </Link>
              <Link href="/work" className={BTN_OUTLINE}>
                {t("ui.ctaSecondary")}
              </Link>
            </div>
          </div>
        </section>

        <SectionDivider />

        <section className={SECTION}>
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("ui.deliverEyebrow")} title={content.deliverTitle} />
            <Reveal className="mt-14">
              <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{deliver}</ul>
            </Reveal>
          </div>
        </section>

        <section className="pb-20 md:pb-28">
          <div className={CONTAINER + " grid gap-14 md:grid-cols-2"}>
            <Reveal>
              <h2 className="motion-soft text-2xl font-semibold tracking-tight rtl:tracking-normal md:text-3xl">
                {content.audienceTitle}
              </h2>
              <ul className="mt-6 grid gap-4">{audience}</ul>
            </Reveal>
            <Reveal>
              <h2 className="motion-soft text-2xl font-semibold tracking-tight rtl:tracking-normal md:text-3xl">
                {content.techTitle}
              </h2>
              <ul className="mt-6 flex flex-wrap gap-2">{tech}</ul>
            </Reveal>
          </div>
        </section>

        <SectionDivider />

        <section className={SECTION}>
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("ui.processEyebrow")} title={content.processTitle} />
            <Reveal className="mt-14">
              <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{steps}</ol>
            </Reveal>
          </div>
        </section>

        {related.length > 0 ? (
          <section className="pb-20 md:pb-28">
            <div className={CONTAINER}>
              <SectionHeading eyebrow={t("ui.workEyebrow")} title={t("ui.workTitle")} />
              <Reveal className="mt-14">
                <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{related}</ul>
              </Reveal>
            </div>
          </section>
        ) : null}

        <SectionDivider />

        <section className={SECTION}>
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("ui.faqEyebrow")} title={t("ui.faqTitle")} />
            <Reveal className="mt-14">
              <div className="grid max-w-3xl gap-3">{faq}</div>
            </Reveal>
          </div>
        </section>

        <section className="pb-20 md:pb-28">
          <div className={CONTAINER}>
            <SectionHeading eyebrow={t("ui.moreEyebrow")} title={t("ui.moreTitle")} />
            <Reveal className="mt-14">
              <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{others}</ul>
            </Reveal>
          </div>
        </section>

        <section className="pb-24 md:pb-32">
          <div className={CONTAINER}>
            <Reveal>
              <div className="motion-hide flex flex-col items-start gap-6 rounded-3xl bg-primary p-8 text-onprimary md:flex-row md:items-center md:justify-between md:p-12">
                <div className="max-w-xl">
                  <h2 className="text-3xl font-semibold tracking-tight rtl:tracking-normal md:text-4xl">
                    {t("ui.ctaTitle")}
                  </h2>
                  <p className="mt-3 text-pretty leading-relaxed opacity-90">{t("ui.ctaText")}</p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-canvas px-6 py-3 text-sm font-semibold text-content transition-opacity hover:opacity-90"
                >
                  {t("ui.ctaButton")}
                  <ArrowIcon />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer {...chrome.footer} />
    </>
  );
}
