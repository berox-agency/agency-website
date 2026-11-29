export const servicePages = [
  { slug: "web-development", index: 1, icon: "web", related: ["bazaro", "stays", "b-food"] },
  { slug: "mobile-development", index: 2, icon: "mobile", related: ["krakebak"] },
  { slug: "design-branding", index: 3, icon: "design", related: ["b-food", "stays"] },
  { slug: "software-saas", index: 4, icon: "saas", related: ["krakebak", "b-food", "stays"] },
  { slug: "ai-automation", index: 5, icon: "ai", related: ["chatbot"] },
  { slug: "support-growth", index: 6, icon: "support", related: [] },
];

export function getServicePage(slug) {
  for (let i = 0; i < servicePages.length; i++) {
    if (servicePages[i].slug === slug) {
      return servicePages[i];
    }
  }
  return null;
}
