/**
 * Sliding active indicator for sidebar navigation.
 *
 * At rest nothing changes: the active item keeps painting its own background. When the
 * active item changes, a single measured layer (aria-hidden, behind the links) starts on
 * the old item and glides to the new one; the real backgrounds are suppressed only while
 * it moves and are handed back underneath it, so the final frame is the original UI.
 *
 * The active item is whatever the existing code marks active (route, back/forward, hash
 * or script state): this module only observes class changes, it never decides them.
 */
import { motion, motionFeatures, prefersReducedMotion, stopTweens, tween } from "../../lib/motion/config";

interface IndicatorOptions {
  container: HTMLElement;
  /** Selector of the active item inside `container`. */
  activeSelector: string;
  iconSelector?: string;
  signal: AbortSignal;
}

type Box = { x: number; y: number; width: number; height: number };

function boxOf(element: HTMLElement, container: HTMLElement): Box {
  const rect = element.getBoundingClientRect();
  const host = container.getBoundingClientRect();
  return {
    x: rect.left - host.left - container.clientLeft + container.scrollLeft,
    y: rect.top - host.top - container.clientTop + container.scrollTop,
    width: rect.width,
    height: rect.height,
  };
}

function isOnScreen(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth;
}

export function attachActiveIndicator({ container, activeSelector, iconSelector, signal }: IndicatorOptions) {
  if (!motionFeatures.navigationIndicator) return;

  let active = container.querySelector<HTMLElement>(activeSelector);
  let moving: HTMLElement | null = null;
  let previous: HTMLElement | null = null;
  let settleTimer = 0;
  let indicator: HTMLElement | null = null;

  const ensureIndicator = () => {
    if (indicator?.isConnected) return indicator;
    indicator = document.createElement("span");
    indicator.className = "motion-nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    container.classList.add("motion-indicator-host");
    container.append(indicator);
    return indicator;
  };

  const release = (element: HTMLElement | null, attribute: string) => element?.removeAttribute(attribute);

  const settle = () => {
    // Hand the background back to the real item first (it fades in under the layer, which
    // has the same colour), then remove the layer once that transition has finished.
    release(moving, "data-motion-indicator-to");
    release(previous, "data-motion-indicator-from");
    moving = null;
    previous = null;
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      if (!moving && indicator) indicator.style.opacity = "0";
    }, 220);
  };

  const animate = (from: HTMLElement, to: HTMLElement) => {
    const layer = ensureIndicator();
    const wasMoving = moving !== null;
    stopTweens(layer);
    let start: Box = boxOf(from, container);
    if (wasMoving) {
      const [x = "0", y = "0"] = (layer.style.translate || "0 0").split(" ");
      start = { x: parseFloat(x) || 0, y: parseFloat(y) || 0, width: layer.offsetWidth, height: layer.offsetHeight };
    }
    const end = boxOf(to, container);
    // The item's background is mid-transition right after the class change: read its
    // settled active colour with transitions briefly off.
    const inlineTransition = to.style.transition;
    to.style.transition = "none";
    const computed = getComputedStyle(to);
    const style = { backgroundColor: computed.backgroundColor, borderRadius: computed.borderRadius };
    to.style.transition = inlineTransition;

    release(moving, "data-motion-indicator-to");
    release(previous, "data-motion-indicator-from");
    window.clearTimeout(settleTimer);
    moving = to;
    previous = from;
    from.setAttribute("data-motion-indicator-from", "");
    to.setAttribute("data-motion-indicator-to", "");

    const place = (box: Box) => ({ translate: `${box.x}px ${box.y}px`, width: `${box.width}px`, height: `${box.height}px` });
    Object.assign(layer.style, place(start), {
      opacity: "1",
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
    });
    tween(layer, place(end), { duration: 0.34, ease: motion.ease.smooth }).addEventListener("finish", settle);
    // A barely-there stretch along the direction of travel (≤ 3%).
    layer.animate([{ scale: "1 1" }, { scale: "1 1.03" }, { scale: "1 1" }], { duration: 340, easing: motion.ease.standard });

    const icon = iconSelector ? to.querySelector<HTMLElement>(iconSelector) : null;
    icon?.animate([{ scale: "1" }, { scale: "1.06" }, { scale: "1" }], { duration: 320, easing: motion.ease.standard });
  };

  const check = () => {
    const next = container.querySelector<HTMLElement>(activeSelector);
    if (next === active) return;
    const from = active;
    active = next;
    if (!from || !next || !from.isConnected || prefersReducedMotion() || !isOnScreen(container)) {
      if (moving) {
        stopTweens(indicator);
        settle();
      }
      return;
    }
    animate(from, next);
  };

  // Class changes are committed before paint; the check runs in the same frame.
  const observer = new MutationObserver(check);
  observer.observe(container, { subtree: true, attributes: true, attributeFilter: ["class"] });

  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
      stopTweens(indicator);
      release(moving, "data-motion-indicator-to");
      release(previous, "data-motion-indicator-from");
      indicator?.remove();
      container.classList.remove("motion-indicator-host");
    },
    { once: true },
  );
}
