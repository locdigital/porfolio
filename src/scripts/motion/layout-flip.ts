/**
 * Layout transitions for the Photos library (view switches and filters) with GSAP Flip.
 *
 * `flipLayout(scope, mutate)` records the on-screen items marked data-flip-id (a stable
 * photo id, never an array index), runs the existing update, then:
 *  - items present before and after glide from their old place to the new one, provided
 *    the photo keeps its proportions (a cropped cover never stretches into a full photo);
 *  - items that left fade out as temporary ghosts of their already-loaded image;
 *  - new items keep the gallery's own scroll-reveal entrance.
 * Only items within the viewport are measured or animated, however large the library.
 */
import { flipReady, gsapReady, motion, motionFeatures, prefersReducedMotion } from "../../lib/motion/config";

const MAX_ITEMS = 48;
const MARGIN = 40;
const RATIO_TOLERANCE = 0.04;

let finishActive: (() => void) | null = null;

function onScreenItems(scope: HTMLElement) {
  const height = window.innerHeight;
  const result: { el: HTMLElement; rect: DOMRect }[] = [];
  for (const el of scope.querySelectorAll<HTMLElement>("[data-flip-id]")) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.bottom < -MARGIN || rect.top > height + MARGIN) continue;
    result.push({ el, rect });
    if (result.length >= MAX_ITEMS) break;
  }
  return result;
}

const ratio = (rect: DOMRect) => rect.width / Math.max(1, rect.height);

export function flipLayout(scope: HTMLElement, mutate: () => void) {
  const gsap = gsapReady;
  const Flip = flipReady;
  finishActive?.();
  if (!motionFeatures.photoTransitions || !gsap || !Flip || prefersReducedMotion()) {
    mutate();
    return;
  }

  const before = onScreenItems(scope);
  const beforeById = new Map(before.map((item) => [item.el.dataset.flipId!, item]));
  const state = Flip.getState(before.map((item) => item.el));

  mutate();

  const after = onScreenItems(scope);
  const matched: HTMLElement[] = [];
  const kept = new Set<string>();
  for (const { el, rect } of after) {
    const id = el.dataset.flipId!;
    const previous = beforeById.get(id);
    if (!previous || previous.el === el && previous.rect.top === rect.top && previous.rect.left === rect.left) continue;
    if (Math.abs(ratio(previous.rect) - ratio(rect)) / ratio(rect) > RATIO_TOLERANCE) continue;
    // Already on screen before: skip the scroll-reveal entrance, it moves instead.
    el.dataset.revealed = "done";
    matched.push(el);
    kept.add(id);
  }

  // Photos that left: a short fade of a ghost copy where they were.
  const ghosts: HTMLElement[] = [];
  for (const [id, { el, rect }] of beforeById) {
    if (kept.has(id) || el.isConnected && after.some((item) => item.el === el)) continue;
    const img = el.querySelector("img");
    const src = img && img.complete && img.naturalWidth > 0 ? img.currentSrc || img.src : "";
    if (!src) continue;
    const ghost = document.createElement("div");
    ghost.className = "motion-flip-ghost";
    ghost.setAttribute("aria-hidden", "true");
    const copy = document.createElement("img");
    copy.alt = "";
    copy.src = src;
    ghost.appendChild(copy);
    Object.assign(ghost.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      borderRadius: getComputedStyle(img!).borderRadius,
    });
    ghosts.push(ghost);
  }
  if (ghosts.length) document.body.append(...ghosts);

  const timeline = gsap.timeline({
    onComplete: () => {
      ghosts.forEach((ghost) => ghost.remove());
      if (finishActive === finish) finishActive = null;
    },
  });
  if (ghosts.length) {
    timeline.to(ghosts, { opacity: 0, scale: 0.98, duration: 0.2, ease: motion.ease.standard }, 0);
  }
  if (matched.length) {
    timeline.add(
      Flip.from(state, {
        targets: matched,
        duration: 0.44,
        ease: motion.ease.shared,
        stagger: Math.min(0.025, 0.3 / matched.length),
        scale: true,
        simple: true,
        prune: true,
      }),
      0,
    );
  }

  const finish = () => {
    timeline.progress(1).kill();
    ghosts.forEach((ghost) => ghost.remove());
    if (finishActive === finish) finishActive = null;
  };
  finishActive = finish;
}
