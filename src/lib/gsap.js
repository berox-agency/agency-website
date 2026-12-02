import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

ScrollTrigger.config({ ignoreMobileResize: true });

const queue = [];
let pumping = false;

function pump() {
  const job = queue.shift();

  if (!job) {
    pumping = false;
    return;
  }

  job();
  window.setTimeout(pump, 16);
}

function enqueue(job) {
  queue.push(job);

  if (!pumping) {
    pumping = true;
    window.requestAnimationFrame(function () {
      window.setTimeout(pump, 0);
    });
  }
}

function useDeferredGSAP(callback, config) {
  return useGSAP(function (context, contextSafe) {
    let cancelled = false;
    let cleanup = null;

    function job() {
      if (cancelled) {
        return;
      }

      context.add(function () {
        cleanup = callback(context, contextSafe);
      });
    }

    enqueue(job);

    return function () {
      cancelled = true;

      const index = queue.indexOf(job);

      if (index !== -1) {
        queue.splice(index, 1);
      }

      if (typeof cleanup === "function") {
        cleanup();
      }
    };
  }, config);
}

export { gsap, ScrollTrigger, useGSAP, useDeferredGSAP };
