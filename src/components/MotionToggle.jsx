"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

function subscribe(callback) {
  const observer = new MutationObserver(callback);

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"],
  });

  return function () {
    observer.disconnect();
  };
}

function getSnapshot() {
  return document.documentElement.getAttribute("data-motion") === "paused";
}

function getServerSnapshot() {
  return false;
}

export default function MotionToggle() {
  const t = useTranslations("Nav");
  const paused = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const label = paused ? t("motionPlay") : t("motionPause");

  function toggle() {
    if (paused) {
      document.documentElement.removeAttribute("data-motion");
    } else {
      document.documentElement.setAttribute("data-motion", "paused");
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface/60 text-content transition duration-300 hover:border-primary hover:text-primary hover:ring-4 hover:ring-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-90"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        {paused ? (
          <path d="M8 5.5v13l10.5-6.5z" />
        ) : (
          <>
            <path d="M9 5.5v13" />
            <path d="M15 5.5v13" />
          </>
        )}
      </svg>
    </button>
  );
}
