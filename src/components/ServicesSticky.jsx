"use client";

import { useRef } from "react";
import { ScrollTrigger, useDeferredGSAP } from "@/lib/gsap";
import SectionHeading from "@/components/SectionHeading";
import MagneticButton from "@/components/MagneticButton";
import AppLink from "@/components/AppLink";
import { ServiceIcon, serviceKeys } from "@/components/ServiceIcons";

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export default function ServicesSticky({
  id = "services",
  eyebrow,
  title,
  text,
  cta,
  items,
  learnMore,
  serviceHrefs,
}) {
  const rootRef = useRef(null);
  const listRef = useRef(null);

  useDeferredGSAP(
    function () {
      const wide = window.matchMedia("(min-width: 1024px)");

      function layout() {
        const list = listRef.current;
        const items = list.querySelectorAll("[data-card]");
        const articles = list.querySelectorAll("[data-card] > article");

        list.removeAttribute("data-stack");

        for (let i = 0; i < articles.length; i++) {
          articles[i].style.minHeight = "";
        }

        if (wide.matches) {
          return;
        }

        let tallest = 0;

        for (let i = 0; i < articles.length; i++) {
          tallest = Math.max(tallest, articles[i].offsetHeight);
        }

        const lastTop = parseFloat(
          getComputedStyle(items[items.length - 1]).top,
        );
        const fits = lastTop + tallest <= window.innerHeight;

        if (fits) {
          for (let i = 0; i < articles.length; i++) {
            articles[i].style.minHeight = tallest + "px";
          }
        }

        list.setAttribute("data-stack", fits ? "on" : "off");
      }

      ScrollTrigger.addEventListener("refreshInit", layout);

      ScrollTrigger.create({
        trigger: listRef.current,
        start: "top bottom",
        end: "bottom top",
      });

      layout();

      return function () {
        ScrollTrigger.removeEventListener("refreshInit", layout);
      };
    },
    { scope: rootRef },
  );

  const cards = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const points = [];

    for (let p = 0; p < item.points.length; p++) {
      points.push(
        <li key={p} className="flex items-start gap-2.5 text-sm text-content">
          <Check />
          <span>{item.points[p]}</span>
        </li>,
      );
    }

    cards.push(
      <li
        key={item.title}
        data-card
        style={{ "--i": i }}
        className="sticky top-[calc(5.5rem+var(--i)*0.75rem)] mb-5 group-data-[stack=off]/list:static lg:top-[calc(7rem+var(--i)*1.25rem)] lg:mb-10"
      >
        <article className="relative isolate overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[0_-14px_30px_-18px_rgba(0,0,0,0.45)] md:p-10 lg:min-h-92">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--primary),transparent)]"
          ></span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 inset-e-6 -z-10 select-none text-[9rem] font-semibold leading-none tracking-tighter text-numeral md:text-[11rem]"
          >
            {"0" + (i + 1)}
          </span>

          <span className="grid h-14 w-14 place-items-center rounded-full border border-line bg-canvas text-primary">
            <ServiceIcon name={serviceKeys[i]} className="h-6 w-6" />
          </span>
          <h3 className="mt-8 text-3xl font-semibold tracking-tight rtl:tracking-normal md:text-4xl">
            {item.title}
          </h3>
          <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted md:text-lg">
            {item.text}
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">{points}</ul>
          <div className="mt-9 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <AppLink
              href={cta.href}
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-onprimary shadow-[0_8px_24px_-12px_rgb(var(--primary-rgb)/0.7)] outline-none transition duration-300 hover:-translate-y-0.5 hover:opacity-90 focus-visible:ring-4 focus-visible:ring-primary/40 active:translate-y-0 active:scale-[0.98] sm:h-auto sm:w-auto sm:py-3"
            >
              {cta.label}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
              >
                <path d="M5 12h14" />
                <path d="M13 6l6 6-6 6" />
              </svg>
            </AppLink>
            <AppLink
              href={serviceHrefs[i]}
              className="group inline-flex h-12 w-full items-center justify-center text-sm font-semibold text-primary outline-none sm:h-auto sm:w-auto"
            >
              <span className="underline decoration-primary/40 decoration-2 underline-offset-4 transition-all duration-300 group-hover:decoration-primary group-hover:underline-offset-8 group-focus-visible:decoration-primary group-focus-visible:underline-offset-8">
                {learnMore}
              </span>
              <span className="sr-only"> {item.title}</span>
            </AppLink>
          </div>
        </article>
      </li>,
    );
  }

  return (
    <section ref={rootRef} id={id} className="scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto grid max-w-site gap-14 px-6 md:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start [@media(max-height:700px)]:lg:top-24">
          <SectionHeading eyebrow={eyebrow} title={title} text={text}>
            <div className="motion-hide mt-8">
              <MagneticButton href={cta.href} variant="outline">
                {cta.label}
              </MagneticButton>
            </div>
          </SectionHeading>
        </div>

        <ol ref={listRef} className="group/list">
          {cards}
          <li
            aria-hidden="true"
            className="h-[20vh] group-data-[stack=off]/list:hidden lg:h-[28vh]"
          ></li>
        </ol>
      </div>
    </section>
  );
}
