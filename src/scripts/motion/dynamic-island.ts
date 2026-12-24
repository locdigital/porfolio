/**
 * "Dynamic Island" notification pill (see lib/notify.ts for the public API).
 *
 * One pill, one live region: a new message replaces the current one, an identical
 * message only restarts the timer, and an error is never cut short by a confirmation
 * (the confirmation waits its turn). The pill is aria-hidden and never takes pointer
 * events or focus; screen readers hear the message through a visually hidden live region.
 */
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
let running: Animation[] = [];

/** Stops every running step where it is (values kept inline). */
function kill() {
  for (const animation of running) {
    try {
      animation.commitStyles();
    } catch {
      // Not rendered.
    }
    animation.cancel();
  }
  running = [];
}

function run(element: HTMLElement, keyframes: Keyframe[], duration: number, ease: string, delay = 0) {
  const animation = element.animate(keyframes, { duration: duration * 1000, easing: ease, delay: delay * 1000, fill: "both" });
  running.push(animation);
  return animation;
}

/** Calls `callback` once the current batch of steps has finished (not if it was interrupted). */
function whenDone(callback?: () => void) {
  const batch = running;
  Promise.all(batch.map((animation) => animation.finished)).then(
    () => {
      if (batch !== running) return;
      kill();
      callback?.();
    },
    () => {},
  );
}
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
  island.style.transform = "translateX(-50%)";
  island.style.opacity = "0";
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
  kill();
  const wasHidden = phase === "hidden";
  current = message;
  phase = "shown";
  fill(message);
  const size = measure();
  content.style.width = `${size.contentWidth}px`;

  if (prefersReducedMotion()) {
    Object.assign(island.style, { width: `${size.width}px`, height: `${size.height}px`, scale: "1", translate: "0 0" });
    for (const el of [icon, text]) Object.assign(el.style, { opacity: "1", translate: "0 0", scale: "1" });
    run(island, [{ opacity: 1 }], motion.duration.micro, "linear");
    whenDone();
    schedule(message.duration);
    return;
  }

  if (wasHidden) {
    // Start as a small capsule (as wide as it is tall), then open to the message's width.
    Object.assign(island.style, { opacity: "0", scale: "0.88", translate: "0 0", width: `${size.height}px`, height: `${size.height}px` });
  }
  icon.style.opacity = "0";
  text.style.opacity = "0";
  run(island, [{ opacity: 1, scale: "1", translate: "0 0" }], 0.36, motion.ease.spring);
  run(island, [{ width: `${size.width}px`, height: `${size.height}px` }], 0.36, motion.ease.smooth, wasHidden ? 0.04 : 0);
  run(icon, [{ opacity: 0, scale: "0.7" }, { opacity: 1, scale: "1" }], 0.22, motion.ease.standard, 0.1);
  run(text, [{ opacity: 0, translate: "0 4px" }, { opacity: 1, translate: "0 0" }], 0.24, motion.ease.standard, 0.14);
  whenDone(() => (content.style.width = ""));
  schedule(message.duration);
}

/** Replaces the visible message: old content fades, the pill resizes, new content rises in. */
function swap(message: Message) {
  const { island, content, icon, text } = dom!;
  if (prefersReducedMotion()) {
    enter(message);
    return;
  }
  kill();
  current = message;
  phase = "shown";
  for (const el of [icon, text]) run(el, [{ opacity: 0, translate: "0 -3px" }], 0.12, motion.ease.exit);
  whenDone(() => {
    fill(message);
    const size = measure();
    content.style.width = `${size.contentWidth}px`;
    run(
      island,
      [{ opacity: 1, scale: "1", translate: "0 0", width: `${size.width}px`, height: `${size.height}px` }],
      0.3,
      motion.ease.smooth,
    );
    run(icon, [{ opacity: 0, translate: "0 0", scale: "0.7" }, { opacity: 1, translate: "0 0", scale: "1" }], 0.2, motion.ease.standard, 0.04);
    run(text, [{ opacity: 0, translate: "0 4px" }, { opacity: 1, translate: "0 0" }], 0.24, motion.ease.standard, 0.08);
    whenDone(() => (content.style.width = ""));
  });
  schedule(message.duration);
}

function leave() {
  if (!dom || phase !== "shown") return;
  const { island, icon, text } = dom;
  window.clearTimeout(hideTimer);
  phase = "leaving";
  kill();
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
    run(island, [{ opacity: 0 }], motion.duration.micro, "linear");
    whenDone(done);
    return;
  }
  for (const el of [text, icon]) run(el, [{ opacity: 0 }], 0.12, motion.ease.exit);
  run(island, [{ width: `${island.offsetHeight}px`, scale: "0.94", translate: "0 -6px", opacity: 0 }], 0.24, motion.ease.exit, 0.06);
  whenDone(done);
}

/** Pulse on a repeated identical action: it acknowledges the click without a new message. */
function pulse() {
  if (!dom || prefersReducedMotion()) return;
  dom.island.animate([{ scale: "1" }, { scale: "1.035" }, { scale: "1" }], { duration: 200, easing: motion.ease.standard });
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

