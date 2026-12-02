"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";

export default function ScrollRefresh() {
  useEffect(function () {
    if (window.__beroxFailsafe) {
      window.clearTimeout(window.__beroxFailsafe);
      window.__beroxFailsafe = null;
    }

    let timer = null;
    let lastHeight = document.documentElement.scrollHeight;

    function refresh() {
      timer = null;

      if (ScrollTrigger.isScrolling()) {
        schedule();
        return;
      }

      ScrollTrigger.refresh();
    }

    function schedule() {
      if (timer) {
        window.clearTimeout(timer);
      }

      timer = window.setTimeout(refresh, 300);
    }

    const observer = new ResizeObserver(function () {
      const height = document.documentElement.scrollHeight;

      if (Math.abs(height - lastHeight) > 2) {
        lastHeight = height;
        schedule();
      }
    });

    observer.observe(document.body);
    window.addEventListener("load", schedule);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }

    return function () {
      observer.disconnect();
      window.removeEventListener("load", schedule);

      if (timer) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  return null;
}
