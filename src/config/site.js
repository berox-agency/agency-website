const PLACEHOLDER_URL = "https://berox.example";

function cleanUrl(value) {
  let url = value;
  while (url.charAt(url.length - 1) === "/") {
    url = url.slice(0, url.length - 1);
  }
  return url;
}

function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return cleanUrl(process.env.NEXT_PUBLIC_SITE_URL);
  }
  return PLACEHOLDER_URL;
}

const url = getSiteUrl();

const isProductionDeploy =
  !process.env.CONTEXT || process.env.CONTEXT === "production";

export const siteConfig = {
  name: "Berox",
  url: url,
  indexable:
    process.env.ALLOW_INDEXING === "true" &&
    isProductionDeploy &&
    url !== PLACEHOLDER_URL,
  email: "beroxagency@gmail.com",
  phone: "+20 101 805 2927",
  whatsapp: "201018052927",
  foundingYear: "2026",
  founders: [
    { name: "Ahmed Alhossiny", role: "Founder & CEO" },
    { name: "Hesham Elshamy", role: "Co-Founder" },
  ],
    socials: [
    {
      name: "Instagram",
      icon: "instagram",
      href: "https://www.instagram.com/beroxagency",
    },
    {
      name: "Facebook",
      icon: "facebook",
      href: "https://www.facebook.com/beroxagency",
    },
    {
      name: "TikTok",
      icon: "tiktok",
      href: "https://www.tiktok.com/@beroxagency",
    },
  ],
  profiles: [],
};
