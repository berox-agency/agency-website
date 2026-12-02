"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { loadScrollTo } from "@/lib/gsap-lazy";

export default function SmoothAnchors() {
  useEffect(function () {
    let warmTimer = null;

    function warm() {
      loadScrollTo();
    }

    if (document.readyState === "complete") {
      warmTimer = window.setTimeout(warm, 1500);
    } else {
      window.addEventListener("load", function onLoad() {
        window.removeEventListener("load", onLoad);
        warmTimer = window.setTimeout(warm, 1500);
      });
    }

    function onClick(event) {
      if (event.defaultPrevented || event.button !== 0) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const link = event.target.closest("a[href^='#']");

      if (!link) {
        return;
      }

      const hash = link.getAttribute("href");

      if (hash.length < 2) {
        return;
      }

      let id = hash.slice(1);

      try {
        id = decodeURIComponent(id);
      } catch (error) {
        return;
      }

      const target = document.getElementById(id);

      if (!target) {
        return;
      }

      event.preventDefault();

      const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const distance = Math.abs(target.getBoundingClientRect().top - offset);

      history.pushState(null, "", hash);

      loadScrollTo().then(function () {
        gsap.to(window, {
          scrollTo: { y: target, offsetY: offset, autoKill: true },
          duration: Math.min(Math.max(distance / 2200, 0.9), 2.4),
          ease: "power3.inOut",
          overwrite: "auto",
          onComplete: function () {
            if (!target.hasAttribute("tabindex")) {
              target.setAttribute("tabindex", "-1");
            }

            target.focus({ preventScroll: true });
          },
        });
      });
    }

    document.addEventListener("click", onClick);

    return function () {
      if (warmTimer) {
        window.clearTimeout(warmTimer);
      }

      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
