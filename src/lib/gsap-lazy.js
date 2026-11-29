import { gsap } from "@/lib/gsap";

let scrollToLoad = null;
let splitTextLoad = null;

export function loadScrollTo() {
  if (!scrollToLoad) {
    scrollToLoad = import("gsap/ScrollToPlugin").then(function (module) {
      gsap.registerPlugin(module.ScrollToPlugin);
      return module.ScrollToPlugin;
    });
  }

  return scrollToLoad;
}

export function loadSplitText() {
  if (!splitTextLoad) {
    splitTextLoad = import("gsap/SplitText").then(function (module) {
      gsap.registerPlugin(module.SplitText);
      return module.SplitText;
    });
  }

  return splitTextLoad;
}
