import { routing } from "@/i18n/routing";
import { siteConfig } from "@/config/site";
import { workProjects } from "@/config/work";
import { servicePages } from "@/config/services";

export default function sitemap() {
  const pages = [
    { path: "", priority: 1, frequency: "monthly", updated: "2026-11-29" },
    { path: "/work", priority: 0.8, frequency: "monthly", updated: "2026-11-29" },
    { path: "/about", priority: 0.7, frequency: "yearly", updated: "2026-11-29" },
    { path: "/contact", priority: 0.7, frequency: "yearly", updated: "2026-11-29" },
  ];

  for (let i = 0; i < servicePages.length; i++) {
    pages.push({
      path: "/services/" + servicePages[i].slug,
      priority: 0.9,
      frequency: "monthly",
      updated: "2026-11-29",
    });
  }

  for (let i = 0; i < workProjects.length; i++) {
    pages.push({
      path: "/work/" + workProjects[i].slug,
      priority: 0.6,
      frequency: "monthly",
      updated: "2026-11-29",
    });
  }

  pages.push({
    path: "/privacy",
    priority: 0.3,
    frequency: "yearly",
    updated: "2026-12-01",
  });

  const entries = [];

  for (let p = 0; p < pages.length; p++) {
    const languages = {};

    for (let l = 0; l < routing.locales.length; l++) {
      const locale = routing.locales[l];
      languages[locale] = siteConfig.url + "/" + locale + pages[p].path;
    }

    languages["x-default"] =
      siteConfig.url + "/" + routing.defaultLocale + pages[p].path;

    for (let l = 0; l < routing.locales.length; l++) {
      const locale = routing.locales[l];

      entries.push({
        url: siteConfig.url + "/" + locale + pages[p].path,
        lastModified: new Date(pages[p].updated),
        changeFrequency: pages[p].frequency,
        priority: pages[p].priority,
        alternates: { languages: languages },
      });
    }
  }

  return entries;
}
