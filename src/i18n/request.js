import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

export default getRequestConfig(async function ({ requestLocale }) {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const base = (await import(`../../messages/${locale}.json`)).default;
  const pages = (await import(`../../messages/pages.${locale}.json`)).default;
  const messages = { ...base, ...pages };

  return { locale, messages };
});
