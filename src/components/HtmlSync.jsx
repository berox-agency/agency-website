"use client";

import { useEffect, useLayoutEffect } from "react";

const useBeforePaint =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

let mountedBefore = false;

export default function HtmlSync() {
  useBeforePaint(function () {
    if (mountedBefore) {
      let stored = null;

      try {
        stored = localStorage.getItem("theme");
      } catch (error) {
        stored = null;
      }

      let theme = stored;

      if (theme !== "light" && theme !== "dark") {
        theme = window.matchMedia("(prefers-color-scheme: light)").matches
          ? "light"
          : "dark";
      }

      document.documentElement.setAttribute("data-theme", theme);

      const meta = document.querySelector('meta[name="theme-color"]');

      if (meta) {
        meta.setAttribute("content", theme === "light" ? "#F3F8F5" : "#08130F");
      }
    }

    mountedBefore = true;
  }, []);

  return null;
}
