/**
 * Motion layer bootstrap, loaded once per host window by ClientScripts (after hydration,
 * so it never delays the first render). Each interaction lives in its own module and can
 * be switched off in lib/motion/config.ts.
 */
import { onPageLoad } from "../page-lifecycle";
import { PAGE_EVENTS, onHistoryTraverse } from "../../lib/navigation";
import { loadGsap, personalityMessages } from "../../lib/motion/config";
import { notify } from "../../lib/notify";
import { attachActiveIndicator } from "./nav-indicator";
import { attachFloatingPreview } from "./floating-preview";
import { initSharedTitles } from "./shared-title";

const root = document.documentElement;

// GSAP is fetched in idle time so the first interaction finds it ready.
const idle = (callback: () => void) => {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(callback, { timeout: 1500 });
  else setTimeout(callback, 300);
};
idle(() => void loadGsap());

// ── Back/Forward: a restored page appears as it was, without replaying its entrance ──
let traversedAt = -Infinity;
onHistoryTraverse(() => (traversedAt = performance.now()));
document.addEventListener(PAGE_EVENTS.afterSwap, () => {
  const traversing = performance.now() - traversedAt < 1500;
  document.getElementById("main-content")?.toggleAttribute("data-motion-static", traversing);
  traversedAt = -Infinity;
});

// The full homepage entrance plays once per session (boot-script.ts sets data-home-intro);
// it is cleared on the first navigation, never on a timer (that would restart animations).
document.addEventListener(PAGE_EVENTS.beforeSwap, () => root.removeAttribute("data-home-intro"), { once: true });

// ── Sidebar indicator: the Workspace sidebar outlives its pages, so it is attached once
// per sidebar element (re-attaching per page would miss the class change of that page).
let sidebarNav: HTMLElement | null = null;
let sidebarController: AbortController | null = null;
const syncSidebarIndicator = () => {
  const nav = document.querySelector<HTMLElement>("#dash-sidebar nav");
  if (nav === sidebarNav) return;
  sidebarController?.abort();
  sidebarNav = nav;
  sidebarController = nav ? new AbortController() : null;
  if (nav && sidebarController) {
    attachActiveIndicator({
      container: nav,
      activeSelector: ".dash-nav-link.active",
      iconSelector: ".dash-nav-icon",
      signal: sidebarController.signal,
    });
  }
};

onPageLoad((signal) => {
  syncSidebarIndicator();

  // Photos library sidebar (part of the page, so it binds per page).
  const photosSidebar = document.querySelector<HTMLElement>("#mp-sidebar");
  if (photosSidebar) {
    attachActiveIndicator({ container: photosSidebar, activeSelector: ".mp-nav-item.is-active", iconSelector: "svg", signal });
  }

  const main = document.getElementById("main-content");
  if (main) attachFloatingPreview(main, signal);
});

initSharedTitles();

// Optional, off by default (lib/motion/config.ts → personalityMessages.enabled).
if (personalityMessages.enabled && window.self === window.top) {
  try {
    const returning = localStorage.getItem("motion-visited") === "1";
    localStorage.setItem("motion-visited", "1");
    if (returning && !sessionStorage.getItem("motion-greeted")) {
      sessionStorage.setItem("motion-greeted", "1");
      window.setTimeout(() => notify({ type: "info", message: personalityMessages.welcomeBack }), 1200);
    }
  } catch {
    // Storage unavailable: no greeting.
  }
}

export {};
