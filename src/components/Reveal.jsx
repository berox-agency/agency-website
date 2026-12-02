"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

export default function Reveal({
  children,
  className = "",
  delay = 0,
  stagger = 0.1,
  y = 20,
}) {
  const rootRef = useRef(null);

  useEffect(
    function () {
      const root = rootRef.current;

      if (!root) {
        return undefined;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return undefined;
      }

      const played = [];

      function play() {
        const found = root.querySelectorAll(".motion-hide, .motion-soft");
        const items = [];

        for (let i = 0; i < found.length; i++) {
          if (found[i].getAttribute("data-revealed") !== "1") {
            found[i].setAttribute("data-revealed", "1");
            items.push(found[i]);
            played.push(found[i]);
          }
        }

        if (items.length === 0) {
          return;
        }

        const each =
          items.length > 1 ? Math.min(stagger, 0.7 / (items.length - 1)) : 0;

        gsap.fromTo(
          items,
          { y: y, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 1,
            delay: delay,
            ease: "power2.out",
            stagger: each,
            force3D: true,
            overwrite: "auto",
            clearProps: "transform",
          },
        );
      }

      if (!("IntersectionObserver" in window)) {
        play();

        return function () {
          if (played.length > 0) {
            gsap.killTweensOf(played);
          }
        };
      }

      const observer = new IntersectionObserver(
        function (entries) {
          for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting || entries[i].boundingClientRect.top < 0) {
              observer.disconnect();
              play();
              return;
            }
          }
        },
        { rootMargin: "0px 0px -12% 0px" },
      );

      observer.observe(root);

      return function () {
        observer.disconnect();

        if (played.length > 0) {
          gsap.killTweensOf(played);
        }
      };
    },
    [delay, stagger, y],
  );

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
