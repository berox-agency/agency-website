import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { servicePages } from "@/config/services";

function translations(locale, namespace) {
  if (locale) {
    return getTranslations({ locale: locale, namespace: namespace });
  }

  return getTranslations(namespace);
}

export async function getChrome(base, locale) {
  const n = await translations(locale, "Nav");
  const f = await translations(locale, "Footer");
  const x = await translations(locale, "Extra");
  const prefix = base === "/" ? "" : base;

  const serviceLinks = [];
  for (let i = 0; i < servicePages.length; i++) {
    serviceLinks.push({
      label: n("service" + servicePages[i].index + "Title"),
      description: n("service" + servicePages[i].index + "Text"),
      href: prefix + "/services/" + servicePages[i].slug,
    });
  }

  const links = [
    { label: n("services"), href: base + "#services", children: serviceLinks },
    { label: n("work"), href: prefix + "/work" },
    { label: x("about"), href: prefix + "/about" },
    { label: n("contact"), href: prefix + "/contact" },
  ];

  const footerLinks = [
    { label: n("home"), href: "/" },
    { label: n("services"), href: "/#services" },
    { label: n("work"), href: "/work" },
    { label: x("about"), href: "/about" },
    { label: n("contact"), href: "/contact" },
    { label: f("privacy"), href: "/privacy" },
  ];

  const contacts = [
    {
      label: f("email"),
      value: siteConfig.email,
      href: "mailto:" + siteConfig.email,
    },
    {
      label: f("phone"),
      value: siteConfig.phone,
      href: "tel:" + siteConfig.phone.split(" ").join(""),
    },
  ];

  return {
    navbar: {
      links: links,
      cta: { label: n("cta"), href: prefix + "/contact" },
      menuLabel: n("menu"),
      closeLabel: n("close"),
    },
    footer: {
      heading: f("heading"),
      cta: {
        label: f("cta"),
        href: "https://wa.me/" + siteConfig.whatsapp,
        target: "_blank",
        rel: "noopener noreferrer",
      },
      links: footerLinks,
      socials: siteConfig.socials,
      contacts: contacts,
      copyright: f("rights"),
      year: new Date().getFullYear(),
      backToTopLabel: f("backToTop"),
      navLabel: f("navLabel"),
    },
  };
}
