"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { gsap, useGSAP } from "@/lib/gsap";
import Logo from "@/components/Logo";

const MAX_WAIT = 10000;
const PREFETCH_DELAY = 1200;
const ARABIC_FONT =
  "var(--font-plex-arabic), var(--font-inter), ui-sans-serif, system-ui, sans-serif";

function motionAllowed() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function SwitchOverlay({ label }) {
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="locale-switch fixed inset-0 z-200 flex flex-col items-center justify-center bg-canvas"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute h-112 w-112 md:h-160 md:w-160 bg-[radial-gradient(closest-side,rgb(var(--primary-rgb)/0.13)_0%,rgb(var(--primary-rgb)/0.06)_45%,rgb(var(--primary-rgb)/0)_100%)]"
      ></span>

      <div className="relative flex flex-col items-center gap-8">
        <span className="preloader-logo">
          <Logo className="h-9 md:h-12" />
        </span>
        <span
          aria-hidden="true"
          className="block h-0.75 w-40 overflow-hidden rounded-full bg-line md:w-52"
        >
          <span className="preloader-bar block h-full w-full rounded-full bg-primary"></span>
        </span>
        <span className="sr-only">{label}</span>
      </div>
    </div>,
    document.body,
  );
}

export default function LanguageSwitcher() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef(null);
  const globeRef = useRef(null);
  const maxTimer = useRef(null);
  const [switchingTo, setSwitchingTo] = useState(null);
  const [overlayOn, setOverlayOn] = useState(false);
  const isSwitching = switchingTo !== null && switchingTo !== locale;
  const { contextSafe } = useGSAP({ scope: rootRef });
  const nextLocale = locale === "en" ? "ar" : "en";
  const nextIsArabic = nextLocale === "ar";

  useEffect(
    function () {
      const timer = window.setTimeout(function () {
        router.prefetch(pathname, { locale: nextLocale });
      }, PREFETCH_DELAY);

      return function () {
        window.clearTimeout(timer);
      };
    },
    [router, pathname, nextLocale],
  );

  useEffect(function () {
    return function () {
      window.clearTimeout(maxTimer.current);
    };
  }, []);

  const spinGlobe = contextSafe(function () {
    if (!motionAllowed()) {
      return;
    }
    gsap.to(globeRef.current, {
      rotate: "+=360",
      duration: 1.1,
      ease: "elastic.out(1, 0.55)",
      overwrite: "auto",
    });
  });

  function warmUp() {
    router.prefetch(pathname, { locale: nextLocale });
  }

  function onPointerEnter() {
    warmUp();
    spinGlobe();
  }

  function switchLocale() {
    if (isSwitching) {
      return;
    }

    window.clearTimeout(maxTimer.current);
    setSwitchingTo(nextLocale);
    setOverlayOn(true);

    maxTimer.current = window.setTimeout(function () {
      setSwitchingTo(null);
      setOverlayOn(false);
    }, MAX_WAIT);

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        router.replace(pathname, { locale: nextLocale });
      });
    });
  }

  return (
    <>
      <button
        ref={rootRef}
        type="button"
        onClick={switchLocale}
        onPointerEnter={onPointerEnter}
        onFocus={warmUp}
        aria-label={(nextIsArabic ? "العربية" : "English") + ", " + t("language")}
        aria-busy={isSwitching}
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface/60 px-3.5 text-sm font-medium text-content transition duration-300 hover:border-primary hover:ring-4 hover:ring-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95"
      >
        <svg
          ref={globeRef}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-4.5 w-4.5"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z" />
        </svg>
        <span
          lang={nextLocale}
          dir={nextIsArabic ? "rtl" : "ltr"}
          style={nextIsArabic ? { fontFamily: ARABIC_FONT } : undefined}
          className="leading-none"
        >
          {nextIsArabic ? "العربية" : "English"}
        </span>
      </button>
      {isSwitching && overlayOn ? <SwitchOverlay label={t("language")} /> : null}
    </>
  );
}
