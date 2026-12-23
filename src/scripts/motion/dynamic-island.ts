/**
 * "Dynamic Island" notification pill (see lib/notify.ts for the public API).
 *
 * One pill, one live region: a new message replaces the current one, an identical
 * message only restarts the timer, and an error is never cut short by a confirmation
 * (the confirmation waits its turn). The pill is aria-hidden and never takes pointer
 * events or focus; screen readers hear the message through a visually hidden live region.
 */
import { gsap } from "gsap";
import type { NotifyOptions, NotifyType } from "../../lib/notify";
import { motion, prefersReducedMotion } from "../../lib/motion/config";

// Lucide glyphs (the site's React icon set), inlined because this pill is plain DOM.
const ICONS: Record<NotifyType, string> = {
  success: '<path d="M20 6 9 17l-5-5"/>',
  error: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  warning:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
};

const DEFAULT_DURATION: Record<NotifyType, number> = { success: 2200, info: 2400, warning: 4000, error: 4000 };

type Message = { type: NotifyType; message: string; duration: number };
type Dom = { island: HTMLElement; content: HTMLElement; icon: HTMLElement; text: HTMLElement; status: HTMLElement; alert: HTMLElement };

let dom: Dom | null = null;
let current: Message | null = null;
let queued: Message | null = null;
let phase: "hidden" | "shown" | "leaving" = "hidden";
let timeline: gsap.core.Timeline | null = null;
let hideTimer = 0;
let hideAt = 0;
let remaining = 0;

function ensureDom(): Dom {
  if (dom?.island.isConnected) return dom;
  const island = document.createElement("div");
  island.className = "motion-island";
  island.setAttribute("aria-hidden", "true");
  const content = document.createElement("div");
  content.className = "motion-island-content";
  const icon = document.createElement("span");
  icon.className = "motion-island-icon";
  const text = document.createElement("span");
  text.className = "motion-island-text";
  content.append(icon, text);
  island.append(content);

  // Live regions exist before they are filled, so the first message is announced too.
  const status = document.createElement("div");
  status.className = "motion-sr-only";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  const alert = document.createElement("div");
  alert.className = "motion-sr-only";
  alert.setAttribute("role", "alert");

  document.body.append(island, status, alert);
  gsap.set(island, { xPercent: -50, autoAlpha: 0 });
  document.addEventListener("visibilitychange", onVisibilityChange);
  dom = { island, content, icon, text, status, alert };
  return dom;
}

function announce(message: Message) {
  if (!dom) return;
  const region = message.type === "error" ? dom.alert : dom.status;
  const other = region === dom.alert ? dom.status : dom.alert;
  other.textContent = "";
  region.textContent = "";
  // A fresh text node in the next frame is reliably announced by VoiceOver and NVDA.
  requestAnimationFrame(() => {
    region.textContent = message.message;
  });
}

function fill(message: Message) {
  if (!dom) return;
  dom.island.dataset.type = message.type;
  dom.icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[message.type]}</svg>`;
  dom.text.textContent = message.message;
}

/** Natural size of the pill for its current content (width/height are otherwise pinned). */
function measure() {
  const { island, content } = dom!;
  const prev = { width: island.style.width, height: island.style.height, contentWidth: content.style.width };
  island.style.width = "auto";
  island.style.height = "auto";
  content.style.width = "auto";
  const size = { width: island.offsetWidth, height: island.offsetHeight, contentWidth: content.offsetWidth };
  island.style.width = prev.width;
  island.style.height = prev.height;
  content.style.width = prev.contentWidth;
  return size;
}

function schedule(duration: number) {
  window.clearTimeout(hideTimer);
  remaining = duration;
  hideAt = Date.now() + duration;
  if (document.hidden) return; // starts counting when the tab is visible again
  hideTimer = window.setTimeout(leave, duration);
}

function onVisibilityChange() {
  if (phase !== "shown") return;
  if (document.hidden) {
    window.clearTimeout(hideTimer);
    remaining = Math.max(600, hideAt - Date.now());
  } else {
    schedule(remaining);
  }
}

function enter(message: Message) {
  const { island, content, icon, text } = dom!;
  timeline?.kill();
  const wasHidden = phase === "hidden";
  current = message;
  phase = "shown";
  fill(message);
  const size = measure();
  content.style.width = `${size.contentWidth}px`;

  if (prefersReducedMotion()) {
    gsap.set(island, { width: size.width, height: size.height, scale: 1, y: 0 });
    gsap.set([icon, text], { opacity: 1, y: 0, scale: 1 });
    timeline = gsap.timeline().to(island, { autoAlpha: 1, duration: motion.duration.micro, ease: "none" });
    schedule(message.duration);
    return;
  }

  if (wasHidden) {
    // Start as a small capsule (as wide as it is tall), then open to the message's width.
    gsap.set(island, { autoAlpha: 0, scale: 0.88, y: 0, width: size.height, height: size.height });
  }
  gsap.set([icon, text], { opacity: 0 });
  timeline = gsap
    .timeline({ onComplete: () => (content.style.width = "") })
    .to(island, { autoAlpha: 1, scale: 1, y: 0, duration: 0.36, ease: motion.ease.spring }, 0)
    .to(island, { width: size.width, height: size.height, duration: 0.36, ease: motion.ease.smooth }, wasHidden ? 0.04 : 0)
    .fromTo(icon, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.22, ease: motion.ease.standard }, 0.1)
    .fromTo(text, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.24, ease: motion.ease.standard }, 0.14);
  schedule(message.duration);
}

/** Replaces the visible message: old content fades, the pill resizes, new content rises in. */
function swap(message: Message) {
  const { island, content, icon, text } = dom!;
  if (prefersReducedMotion()) {
    enter(message);
    return;
  }
  timeline?.kill();
  current = message;
  phase = "shown";
  let size = { width: 0, height: 0, contentWidth: 0 };
  timeline = gsap
    .timeline({ onComplete: () => (content.style.width = "") })
    .to([icon, text], { opacity: 0, y: -3, duration: 0.12, ease: motion.ease.exit })
    .add(() => {
      fill(message);
      size = measure();
      content.style.width = `${size.contentWidth}px`;
    })
    .to(island, { autoAlpha: 1, scale: 1, y: 0, width: () => size.width, height: () => size.height, duration: 0.3, ease: motion.ease.smooth })
    .fromTo(icon, { opacity: 0, y: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: motion.ease.standard }, "<0.04")
    .fromTo(text, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.24, ease: motion.ease.standard }, "<0.04");
  schedule(message.duration);
}

function leave() {
  if (!dom || phase !== "shown") return;
  const { island, icon, text } = dom;
  window.clearTimeout(hideTimer);
  phase = "leaving";
  timeline?.kill();
  const done = () => {
    phase = "hidden";
    current = null;
    const next = queued;
    queued = null;
    if (next) {
      announce(next);
      enter(next);
    }
  };
  if (prefersReducedMotion()) {
    timeline = gsap.timeline({ onComplete: done }).to(island, { autoAlpha: 0, duration: motion.duration.micro, ease: "none" });
    return;
  }
  timeline = gsap
    .timeline({ onComplete: done })
    .to([text, icon], { opacity: 0, duration: 0.12, ease: motion.ease.exit })
    .to(
      island,
      { width: () => island.offsetHeight, scale: 0.94, y: -6, autoAlpha: 0, duration: 0.24, ease: motion.ease.exit },
      0.06,
    );
}

/** Pulse on a repeated identical action: it acknowledges the click without a new message. */
function pulse() {
  if (!dom || prefersReducedMotion()) return;
  gsap.fromTo(dom.island, { scale: 1 }, { scale: 1.035, duration: 0.1, ease: motion.ease.standard, yoyo: true, repeat: 1, overwrite: "auto" });
}

export function showIsland(options: NotifyOptions) {
  const type = options.type ?? "success";
  const message: Message = { type, message: options.message, duration: options.duration ?? DEFAULT_DURATION[type] };
  ensureDom();

  if (phase === "shown" && current && current.type === message.type && current.message === message.message) {
    schedule(message.duration);
    pulse();
    return;
  }
  // An error stays readable for its full time; the newer, less important message waits.
  if (phase === "shown" && current?.type === "error" && message.type !== "error") {
    queued = message;
    return;
  }
  announce(message);
  if (phase === "shown") swap(message);
  else enter(message);
}

/** Hides the pill immediately (used by tests and teardown). */
export function hideIsland() {
  queued = null;
  leave();
}
