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
import { gsapReady, loadGsap, motion, motionFeatures, prefersReducedMotion } from "../../lib/motion/config";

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
  void loadGsap();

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
      if (!moving && indicator) gsapReady?.set(indicator, { autoAlpha: 0 });
    }, 220);
  };

  const animate = (from: HTMLElement, to: HTMLElement) => {
    const gsap = gsapReady;
    if (!gsap) return;
    const layer = ensureIndicator();
    const wasMoving = moving !== null && gsap.isTweening(layer);
    const start: Box = wasMoving
      ? {
          x: Number(gsap.getProperty(layer, "x")),
          y: Number(gsap.getProperty(layer, "y")),
          width: Number(gsap.getProperty(layer, "width")),
          height: Number(gsap.getProperty(layer, "height")),
        }
      : boxOf(from, container);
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

    gsap.killTweensOf(layer);
    gsap.set(layer, {
      ...start,
      autoAlpha: 1,
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
    });
    gsap.to(layer, {
      ...end,
      duration: 0.34,
      ease: motion.ease.smooth,
      onComplete: settle,
    });
    // A barely-there stretch along the direction of travel (≤ 3%).
    gsap.fromTo(layer, { scaleY: 1 }, { scaleY: 1.03, duration: 0.17, ease: motion.ease.standard, yoyo: true, repeat: 1 });

    const icon = iconSelector ? to.querySelector<HTMLElement>(iconSelector) : null;
    if (icon) {
      gsap.fromTo(
        icon,
        { scale: 1 },
        { scale: 1.06, duration: 0.16, ease: motion.ease.standard, yoyo: true, repeat: 1, clearProps: "scale" },
      );
    }
  };

  const check = () => {
    const next = container.querySelector<HTMLElement>(activeSelector);
    if (next === active) return;
    const from = active;
    active = next;
    if (!from || !next || !from.isConnected || prefersReducedMotion() || !isOnScreen(container)) {
      if (moving) {
        gsapReady?.killTweensOf(indicator);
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
      if (indicator) gsapReady?.killTweensOf(indicator);
      release(moving, "data-motion-indicator-to");
      release(previous, "data-motion-indicator-from");
      indicator?.remove();
      container.classList.remove("motion-indicator-host");
    },
    { once: true },
  );
}
