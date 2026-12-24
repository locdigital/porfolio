/**
 * Floating image preview for list items marked with data-preview-src (Work rows on the
 * homepage). A single decorative layer follows the pointer with light inertia and a tilt
 * from pointer velocity; it never takes pointer events and is only enabled for a precise,
 * hovering pointer. Everything it shows is also available without hovering.
 */
import {
  MOTION_EVENTS,
  hasFinePointer,
  motion,
  motionFeatures,
  prefersReducedMotion,
  stopTweens,
  tween,
} from "../../lib/motion/config";
import { PAGE_EVENTS } from "../../lib/navigation";

const ITEM_SELECTOR = "[data-preview-src]";
const ENTER_DELAY_MS = 100;
const OFFSET = 24;
const EDGE = 16;
const MAX_TILT = 3;

/** Time constants (s) of the follow inertia. */
const FOLLOW_TAU = 0.11;
const TILT_TAU = 0.15;

export function attachFloatingPreview(scope: HTMLElement, signal: AbortSignal) {
  if (!motionFeatures.floatingPreview || !hasFinePointer()) return;
  if (!scope.querySelector(ITEM_SELECTOR)) return;

  let layer: HTMLDivElement | null = null;
  let images: HTMLImageElement[] = [];
  let front = 0;
  let item: HTMLElement | null = null;
  let shownSrc = "";
  let visible = false;
  let enterTimer = 0;
  let settleTimer = 0;
  let loadToken = 0;
  let pointer = { x: 0, y: 0, t: 0 };
  let velocity = 0;
  // Pointer follow: current and target position/tilt, eased each frame.
  const now = { x: 0, y: 0, r: 0 };
  const goal = { x: 0, y: 0, r: 0 };
  let frame = 0;
  let last = 0;
  const paint = () => {
    if (!layer) return;
    layer.style.translate = `${now.x}px ${now.y}px`;
    layer.style.rotate = `${now.r}deg`;
  };
  const step = (time: number) => {
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
    last = time;
    const k = 1 - Math.exp(-dt / FOLLOW_TAU);
    const kr = 1 - Math.exp(-dt / TILT_TAU);
    now.x += (goal.x - now.x) * k;
    now.y += (goal.y - now.y) * k;
    now.r += (goal.r - now.r) * kr;
    paint();
    const settled = Math.abs(goal.x - now.x) < 0.2 && Math.abs(goal.y - now.y) < 0.2 && Math.abs(goal.r - now.r) < 0.02;
    frame = settled ? 0 : requestAnimationFrame(step);
  };
  const kick = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const failed = new Set<string>();

  const ensureLayer = () => {
    if (layer?.isConnected) return layer;
    layer = document.createElement("div");
    layer.className = "motion-preview";
    layer.setAttribute("aria-hidden", "true");
    images = [0, 1].map(() => {
      const img = document.createElement("img");
      img.className = "motion-preview-img";
      img.alt = "";
      img.decoding = "async";
      img.draggable = false;
      layer!.appendChild(img);
      return img;
    });
    document.body.appendChild(layer);
    Object.assign(layer.style, { opacity: "0", scale: "0.94", translate: "0 0" });
    for (const img of images) img.style.opacity = "0";
    return layer;
  };

  /** Top-left of the layer for the current pointer: below-right, flipped near edges. */
  const target = () => {
    const width = layer?.offsetWidth ?? 240;
    const height = layer?.offsetHeight ?? 160;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    let x = pointer.x + OFFSET;
    let y = pointer.y + OFFSET;
    if (x + width > viewportWidth - EDGE) x = pointer.x - OFFSET - width;
    if (y + height > viewportHeight - EDGE) y = pointer.y - OFFSET - height;
    x = Math.min(Math.max(EDGE, x), Math.max(EDGE, viewportWidth - width - EDGE));
    y = Math.min(Math.max(EDGE, y), Math.max(EDGE, viewportHeight - height - EDGE));
    return { x, y };
  };

  const follow = (immediate: boolean) => {
    if (!layer) return;
    const { x, y } = target();
    goal.x = x;
    goal.y = y;
    if (immediate || prefersReducedMotion()) {
      cancelAnimationFrame(frame);
      frame = 0;
      now.x = x;
      now.y = y;
      now.r = goal.r = 0;
      paint();
      return;
    }
    goal.r = Math.min(MAX_TILT, Math.max(-MAX_TILT, velocity * 2.4));
    kick();
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      velocity = 0;
      goal.r = 0;
      kick();
    }, 120);
  };

  const hide = () => {
    window.clearTimeout(enterTimer);
    window.clearTimeout(settleTimer);
    loadToken++;
    item = null;
    if (!visible || !layer) return;
    visible = false;
    const reduced = prefersReducedMotion();
    goal.r = 0;
    kick();
    stopTweens(layer);
    tween(layer, { opacity: 0, scale: reduced ? "1" : "0.96" }, { duration: reduced ? motion.duration.instant : 0.2, ease: motion.ease.standard });
  };

  /** Loads and decodes the image off-screen; stale results (pointer already moved on) are ignored. */
  const present = async (src: string) => {
    if (!ensureLayer()) return;
    const token = ++loadToken;
    const back = images[1 - front];
    if (src === shownSrc && visible) return;
    if (back.getAttribute("src") !== src) back.src = src;
    try {
      await back.decode();
    } catch {
      failed.add(src);
      if (token === loadToken) hide();
      return;
    }
    if (token !== loadToken || !layer) return;
    layer.style.aspectRatio = `${back.naturalWidth} / ${back.naturalHeight}`;
    const reduced = prefersReducedMotion();
    const previousFront = images[front];
    front = 1 - front;
    shownSrc = src;
    back.style.zIndex = "1";
    previousFront.style.zIndex = "0";
    stopTweens(back);
    stopTweens(previousFront);

    if (!visible) {
      visible = true;
      Object.assign(back.style, { opacity: "1", scale: "1" });
      previousFront.style.opacity = "0";
      follow(true);
      stopTweens(layer);
      tween(
        layer,
        [
          { opacity: 0, scale: reduced ? "1" : "0.94" },
          { opacity: 1, scale: "1" },
        ],
        { duration: reduced ? motion.duration.instant : motion.duration.fast, ease: motion.ease.smooth },
      );
      return;
    }
    // Already showing another item: crossfade in place, the layer keeps following.
    tween(
      back,
      [
        { opacity: 0, scale: reduced ? "1" : "1.025" },
        { opacity: 1, scale: "1" },
      ],
      { duration: reduced ? motion.duration.instant : 0.22, ease: motion.ease.standard },
    );
    tween(previousFront, { opacity: 0 }, { duration: 0.22, ease: motion.ease.standard, delay: 0.04 });
  };

  const onPointerOver = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const next = (event.target as Element | null)?.closest<HTMLElement>(ITEM_SELECTOR);
    if (!next || next === item || !scope.contains(next)) return;
    const src = next.dataset.previewSrc ?? "";
    if (!src || failed.has(src)) return;
    item = next;
    pointer = { x: event.clientX, y: event.clientY, t: event.timeStamp };
    window.clearTimeout(enterTimer);
    if (visible) {
      void present(src);
      return;
    }
    enterTimer = window.setTimeout(() => {
      if (item === next) void present(src);
    }, ENTER_DELAY_MS);
  };

  const onPointerOut = (event: PointerEvent) => {
    if (!item) return;
    const to = event.relatedTarget as Element | null;
    if (to && to.closest(ITEM_SELECTOR) && scope.contains(to)) return; // moving to another item
    if (to && item.contains(to)) return;
    hide();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!item) return;
    const dt = Math.max(1, event.timeStamp - pointer.t);
    const vx = (event.clientX - pointer.x) / dt; // px per ms
    velocity = velocity * 0.75 + vx * 0.25;
    pointer = { x: event.clientX, y: event.clientY, t: event.timeStamp };
    if (visible) follow(false);
  };

  scope.addEventListener("pointerover", onPointerOver, { signal });
  scope.addEventListener("pointerout", onPointerOut, { signal });
  window.addEventListener("pointermove", onPointerMove, { signal, passive: true });
  document.addEventListener("scroll", hide, { signal, capture: true, passive: true });
  window.addEventListener("blur", hide, { signal });
  window.addEventListener("resize", hide, { signal });
  document.addEventListener("visibilitychange", () => document.hidden && hide(), { signal });
  document.addEventListener(MOTION_EVENTS.dismissTransient, hide, { signal });
  document.addEventListener(PAGE_EVENTS.beforeSwap, hide, { signal });

  signal.addEventListener(
    "abort",
    () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(settleTimer);
      loadToken++;
      cancelAnimationFrame(frame);
      [layer, ...images].forEach(stopTweens);
      layer?.remove();
      layer = null;
    },
    { once: true },
  );
}
