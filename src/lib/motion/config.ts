/**
 * Motion layer configuration: one place for every duration, ease, distance and feature
 * switch used by the motion interactions (src/scripts/motion/*). CSS-driven entrances read
 * the mirrored custom properties in styles/motion-tokens.css .
 *
 * Tune a value here and it applies everywhere; flip a flag in `motionFeatures` to turn a
 * whole interaction off without touching its code.
 */

export const motion = {
  duration: {
    instant: 0.1,
    micro: 0.16,
    fast: 0.24,
    normal: 0.32,
    medium: 0.42,
    slow: 0.56,
    reveal: 0.68,
  },
  ease: {
    standard: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
    smooth: "cubic-bezier(0.215, 0.61, 0.355, 1)",
    premium: "cubic-bezier(0.165, 0.84, 0.44, 1)",
    enter: "cubic-bezier(0.215, 0.61, 0.355, 1)",
    exit: "cubic-bezier(0.55, 0.085, 0.68, 0.53)",
    spring: "cubic-bezier(0.34, 1.35, 0.64, 1)",
    transition: "cubic-bezier(0.455, 0.03, 0.515, 0.955)",
    shared: "cubic-bezier(0.645, 0.045, 0.355, 1)",
  },
  distance: {
    micro: 4,
    small: 8,
    medium: 12,
    large: 16,
  },
  scale: {
    press: 0.98,
    hover: 1.02,
    enter: 0.96,
  },
  stagger: {
    fast: 0.035,
    normal: 0.055,
    slow: 0.075,
  },
} as const;

/** Independent switches for each interaction. */
export const motionFeatures = {
  navigationIndicator: true,
  textReveal: true,
  dynamicIsland: true,
  floatingPreview: true,
  photoTransitions: true,
  commandPalette: true,
} as const;

/** Passive "personality" notifications. Off by default: they never interrupt browsing. */
export const personalityMessages = {
  enabled: false,
  welcomeBack: "Welcome back!",
  photos: "Through my lens.",
  returning: "Good to see you again.",
  work: "Still optimizing campaigns?",
} as const;

/** Fired to dismiss transient overlays (floating previews) when a dialog or viewer opens. */
export const MOTION_EVENTS = {
  dismissTransient: "motion:dismiss-transient",
} as const;

export function dismissTransientOverlays() {
  if (typeof document === "undefined") return;
  document.dispatchEvent(new Event(MOTION_EVENTS.dismissTransient));
}

const query = (media: string) =>
  typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(media).matches;

/** Read live on every call, so a runtime change of the OS setting applies to the next animation. */
export function prefersReducedMotion() {
  return query("(prefers-reduced-motion: reduce)");
}

/** A precise pointer that can hover (mouse or trackpad), regardless of viewport width. */
export function hasFinePointer() {
  return query("(hover: hover) and (pointer: fine)");
}

// ── Web Animations helpers ──
const tracked = new WeakMap<Element, Set<Animation>>();

/**
 * Animates `element` towards `keyframes` (one keyframe = from its current value). On finish
 * the end values are written to the inline style, like a regular "to" tween.
 */
export function tween(
  element: Element,
  keyframes: Keyframe | Keyframe[],
  options: { duration: number; ease?: string; delay?: number },
): Animation {
  const animation = element.animate(Array.isArray(keyframes) ? keyframes : [keyframes], {
    duration: options.duration * 1000,
    easing: options.ease ?? "linear",
    delay: (options.delay ?? 0) * 1000,
    fill: "both",
  });
  let set = tracked.get(element);
  if (!set) tracked.set(element, (set = new Set()));
  set.add(animation);
  animation.addEventListener("finish", () => {
    try {
      animation.commitStyles();
    } catch {
      // Element no longer rendered.
    }
    animation.cancel();
    set!.delete(animation);
  });
  return animation;
}

/** Stops the element's tweens where they are (current values kept inline). */
export function stopTweens(element: Element | null | undefined) {
  if (!element) return;
  const set = tracked.get(element);
  if (!set) return;
  for (const animation of set) {
    try {
      animation.commitStyles();
    } catch {
      // Element no longer rendered.
    }
    animation.cancel();
  }
  set.clear();
}
