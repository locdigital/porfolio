/**
 * Layout transitions for the Photos library (view switches and filters), FLIP with Web Animations.
 *
 * `flipLayout(scope, mutate)` records the on-screen items marked data-flip-id (a stable
 * photo id, never an array index), runs the existing update, then:
 *  - items present before and after glide from their old place to the new one, provided
 *    the photo keeps its proportions (a cropped cover never stretches into a full photo);
 *  - items that left fade out as temporary ghosts of their already-loaded image;
 *  - new items keep the gallery's own scroll-reveal entrance.
 * Only items within the viewport are measured or animated, however large the library.
 */
import { motion, motionFeatures, prefersReducedMotion } from "../../lib/motion/config";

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
  finishActive?.();
  if (!motionFeatures.photoTransitions || prefersReducedMotion()) {
    mutate();
    return;
  }

  const before = onScreenItems(scope);
  const beforeById = new Map(before.map((item) => [item.el.dataset.flipId!, item]));

  mutate();

  const after = onScreenItems(scope);
  const matched: { el: HTMLElement; from: DOMRect; to: DOMRect }[] = [];
  const kept = new Set<string>();
  for (const { el, rect } of after) {
    const id = el.dataset.flipId!;
    const previous = beforeById.get(id);
    if (!previous || previous.el === el && previous.rect.top === rect.top && previous.rect.left === rect.left) continue;
    if (Math.abs(ratio(previous.rect) - ratio(rect)) / ratio(rect) > RATIO_TOLERANCE) continue;
    // Already on screen before: skip the scroll-reveal entrance, it moves instead.
    el.dataset.revealed = "done";
    matched.push({ el, from: previous.rect, to: rect });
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

  const animations: Animation[] = ghosts.map((ghost) =>
    ghost.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "0.98" }], {
      duration: 200,
      easing: motion.ease.standard,
      fill: "forwards",
    }),
  );
  const stagger = matched.length ? Math.min(25, 300 / matched.length) : 0;
  matched.forEach(({ el, from, to }, index) => {
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    const sx = from.width / Math.max(1, to.width);
    const sy = from.height / Math.max(1, to.height);
    animations.push(
      el.animate(
        [
          { transformOrigin: "0 0", translate: `${dx}px ${dy}px`, scale: `${sx} ${sy}` },
          { transformOrigin: "0 0", translate: "0 0", scale: "1 1" },
        ],
        { duration: 440, easing: motion.ease.shared, delay: index * stagger, fill: "backwards" },
      ),
    );
  });

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    animations.forEach((animation) => animation.cancel());
    ghosts.forEach((ghost) => ghost.remove());
    if (finishActive === finish) finishActive = null;
  };
  finishActive = finish;
  void Promise.all(animations.map((animation) => animation.finished)).then(finish, () => {});
}
