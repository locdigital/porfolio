/**
 * Motion layer configuration: one place for every duration, ease, distance and feature
 * switch used by the GSAP interactions (src/scripts/motion/*). CSS-driven entrances read
 * the mirrored custom properties in styles/motion-tokens.css ("GSAP motion layer").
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
    standard: "power2.out",
    smooth: "power3.out",
    premium: "power4.out",
    enter: "power3.out",
    exit: "power2.in",
    spring: "back.out(1.25)",
    transition: "power2.inOut",
    shared: "power3.inOut",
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

/** Touch-first devices move 35% less (tablets and phones). */
export function distance(value: number) {
  return query("(pointer: coarse)") ? Math.round(value * 0.65) : value;
}

type Gsap = typeof import("gsap").gsap;
type FlipPlugin = typeof import("gsap/Flip").Flip;

let gsapPromise: Promise<Gsap> | null = null;
let flipPromise: Promise<FlipPlugin> | null = null;
/** Set once GSAP has loaded, for code that must run synchronously (before paint). */
export let gsapReady: Gsap | null = null;
export let flipReady: FlipPlugin | null = null;

/** GSAP is code-split: it loads after hydration and never blocks the first render. */
export function loadGsap(): Promise<Gsap> {
  gsapPromise ??= import("gsap").then(({ gsap }) => {
    gsapReady = gsap;
    return gsap;
  });
  return gsapPromise;
}

export function loadFlip(): Promise<FlipPlugin> {
  flipPromise ??= Promise.all([loadGsap(), import("gsap/Flip")]).then(([gsap, { Flip }]) => {
    gsap.registerPlugin(Flip);
    flipReady = Flip;
    return Flip;
  });
  return flipPromise;
}
