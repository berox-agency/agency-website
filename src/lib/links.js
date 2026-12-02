import { routing } from "@/i18n/routing";

export function isInternal(href) {
  return (
    typeof href === "string" &&
    href.charAt(0) === "/" &&
    href.charAt(1) !== "/"
  );
}

export function localeFree(href) {
  for (let i = 0; i < routing.locales.length; i++) {
    const prefix = "/" + routing.locales[i];

    if (href === prefix) {
      return "/";
    }

    const next = href.charAt(prefix.length);

    if (href.indexOf(prefix) === 0 && (next === "/" || next === "#")) {
      const rest = href.slice(prefix.length);
      return rest.charAt(0) === "#" ? "/" + rest : rest;
    }
  }

  return href;
}
