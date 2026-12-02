import { servicePages } from "@/config/services";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ServicesSticky from "@/components/ServicesSticky";
import ProcessTimeline from "@/components/ProcessTimeline";
import Footer from "@/components/Footer";
import { techStack } from "@/config/tech-stack";
import WhyBerox from "@/components/WhyBerox";
import Faq from "@/components/Faq";
import WorkSection from "@/components/WorkSection";
import SectionDivider from "@/components/SectionDivider";
import { getWorkConfig } from "@/config/work";
import JsonLd from "@/components/JsonLd";
import { homeSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { getChrome } from "@/lib/chrome";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale, namespace: "Metadata" });

  return buildMetadata({
    locale: locale,
    path: "",
    title: t("title"),
    description: t("description"),
  });
}

export default async function HomePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const n = await getTranslations("Nav");
  const s = await getTranslations("Services");
  const p = await getTranslations("Process");
  const w = await getTranslations("WhyBerox");
  const q = await getTranslations("Faq");
  const k = await getTranslations("Work");
  const meta = await getTranslations("Metadata");
  const x = await getTranslations("Extra");

  const base = "/" + locale;
  const workHref = base + "/work";
  const contactHref = base + "/contact";

  const chrome = await getChrome("/" + locale);
  chrome.navbar.links[0].href = "#services";
  chrome.footer.links[1].href = "#services";

  const services = [
    n("service1Title"),
    n("service2Title"),
    n("service3Title"),
    n("service4Title"),
    n("service5Title"),
    n("service6Title"),
  ];

  const serviceHrefs = [];
  for (let i = 0; i < servicePages.length; i++) {
    serviceHrefs.push(base + "/services/" + servicePages[i].slug);
  }

  const servicesProps = {
    eyebrow: s("eyebrow"),
    title: s("title"),
    text: s("text"),
    cta: { label: s("cta"), href: contactHref },
    items: s.raw("items"),
    learnMore: x("learnMore"),
    serviceHrefs: serviceHrefs,
  };

  const processProps = {
    eyebrow: p("eyebrow"),
    title: p("title"),
    text: p("text"),
    cta: { label: p("cta"), href: contactHref },
    items: p.raw("items"),
  };

  const workItems = k.raw("projects");
  const projects = [];
  for (let i = 0; i < workItems.length && i < 3; i++) {
    const config = getWorkConfig(workItems[i].slug);
    projects.push({
      ...workItems[i],
      href: "/work/" + workItems[i].slug,
      live: config ? config.live : "",
      liveLabel: config ? config.liveLabel : "",
      cover: config ? config.cover : "",
      coverMobile: config ? config.coverMobile : "",
    });
  }

  return (
    <>
      <JsonLd
        data={homeSchema({
          locale: locale,
          name: meta("title"),
          description: meta("description"),
        })}
      />
      <Navbar {...chrome.navbar} />
      <main>
        <Hero
          eyebrow={t("eyebrow")}
          headlineStart={t("titleStart")}
          words={t.raw("words")}
          headlineEnd={t("titleEnd")}
          text={t("subtitle")}
          primaryCta={{ label: t("primary"), href: contactHref }}
          secondaryCta={{ label: t("secondary"), href: "#work" }}
          services={services}
          servicesLabel={t("servicesLabel")}
        />
        <ServicesSticky id="services" {...servicesProps} />
        <SectionDivider />
        <WorkSection
          id="work"
          eyebrow={k("eyebrow")}
          title={k("title")}
          text={k("text")}
          cta={{ label: k("cta"), href: contactHref }}
          viewAll={{ label: k("ui.viewAll"), href: workHref }}
          placeholders={k.raw("placeholders")}
          projects={projects}
          liveText={k("ui.live")}
        />
        <SectionDivider />
        <ProcessTimeline id="process" {...processProps} />
        <SectionDivider />
        <WhyBerox
          id="why-berox"
          eyebrow={w("eyebrow")}
          title={w("title")}
          text={w("text")}
          features={w.raw("features")}
          stack={{
            label: w("stackLabel"),
            ariaLabel: w("stackAria"),
            items: techStack,
          }}
        />
        <SectionDivider />
        <Faq
          id="faq"
          eyebrow={q("eyebrow")}
          title={q("title")}
          text={q("text")}
          allLabel={q("allLabel")}
          tabsLabel={q("tabsLabel")}
          tabs={q.raw("tabs")}
          banner={{
            title: q("banner.title"),
            text: q("banner.text"),
            cta: { label: q("banner.cta"), href: contactHref },
          }}
        />
      </main>
      <Footer {...chrome.footer} />
    </>
  );
}
