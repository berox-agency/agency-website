"use client";

import { useTranslations } from "next-intl";

export default function ErrorPage({ reset }) {
  const t = useTranslations("Error");

  return (
    <main className="grid min-h-svh place-items-center px-6 text-center">
      <div className="max-w-md">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-4 text-muted">{t("text")}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 inline-flex h-12 cursor-pointer items-center rounded-full bg-primary px-7 text-sm font-semibold text-onprimary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {t("retry")}
        </button>
      </div>
    </main>
  );
}
