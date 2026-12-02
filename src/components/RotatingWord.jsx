"use client";

import { useRef, useSyncExternalStore } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const FIRST_DELAY = 2.4;
const HOLD = 2.4;

const BLUR = "blur(8px)";
const CLEAR = "blur(0px)";

function subscribe() {
  return function () {};
}

function getSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export default function RotatingWord({ words }) {
  const trackRef = useRef(null);
  const wordRefs = useRef([]);
  const ready = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useGSAP(
    function () {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", function () {
        const track = trackRef.current;
        const els = [];

        for (let i = 0; i < words.length; i++) {
          if (wordRefs.current[i]) {
            els.push(wordRefs.current[i]);
          }
        }

        const total = els.length;

        if (total < 2 || !track) {
          return undefined;
        }

        let current = 0;
        let timer = null;
        let tl = null;
        let animating = false;
        let visible = true;

        function widthOf(el) {
          return el.getBoundingClientRect().width;
        }

        function fit() {
          if (!animating) {
            gsap.set(track, { width: widthOf(els[current]) });
          }
        }

        fit();

        const observer = new ResizeObserver(fit);

        for (let i = 0; i < total; i++) {
          observer.observe(els[i]);
        }

        function step() {
          const from = els[current];
          current = (current + 1) % total;
          const to = els[current];

          animating = true;

          tl = gsap.timeline({
            onComplete: function () {
              gsap.set(from, { yPercent: 110, filter: "none" });
              animating = false;
              fit();
              timer = gsap.delayedCall(HOLD, step);

              if (!visible) {
                timer.pause();
              }
            },
          });

          tl.to(
            track,
            { width: widthOf(to), duration: 0.9, ease: "power3.inOut" },
            0,
          );

          tl.to(
            from,
            {
              yPercent: -110,
              autoAlpha: 0,
              filter: BLUR,
              duration: 0.5,
              ease: "power3.in",
            },
            0,
          );

          tl.fromTo(
            to,
            { yPercent: 110, autoAlpha: 0, filter: BLUR },
            {
              yPercent: 0,
              autoAlpha: 1,
              filter: CLEAR,
              duration: 0.9,
              ease: "power4.out",
              immediateRender: false,
            },
            0.28,
          );

          tl.set(to, { clearProps: "filter" });
        }

        timer = gsap.delayedCall(FIRST_DELAY, step);

        const watcher = new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;

          if (animating) {
            if (tl) {
              if (visible) {
                tl.resume();
              } else {
                tl.pause();
              }
            }
          } else if (timer) {
            if (visible) {
              timer.resume();
            } else {
              timer.pause();
            }
          }
        });

        watcher.observe(track);

        return function () {
          if (timer) {
            timer.kill();
          }

          if (tl) {
            tl.kill();
          }

          watcher.disconnect();
          observer.disconnect();
          gsap.set(track, { clearProps: "width" });

          for (let i = 0; i < total; i++) {
            gsap.set(els[i], { clearProps: "all" });
          }
        };
      });

      return function () {
        mm.revert();
      };
    },
    { scope: trackRef, dependencies: [ready], revertOnUpdate: true },
  );

  if (!words || words.length === 0) {
    return null;
  }

  const items = [];
  const shown = ready ? words.length : 1;

  for (let i = 0; i < shown; i++) {
    items.push(
      <span
        key={words[i]}
        ref={function (node) {
          wordRefs.current[i] = node;
        }}
        aria-hidden={i === 0 ? undefined : "true"}
        className={
          "col-start-1 row-start-1 whitespace-nowrap" +
          (i === 0 ? "" : " invisible")
        }
      >
        {words[i]}
      </span>,
    );
  }

  return (
    <span className="flex justify-center py-[0.1em]">
      <span className="relative flex overflow-hidden px-[0.1em] py-[0.08em] text-primary">
        <span
          ref={trackRef}
          className="grid shrink-0 grid-cols-[minmax(0,1fr)] justify-items-center"
        >
          {items}
        </span>
      </span>
    </span>
  );
}
