/**
 * Shared-element transition between a photo thumbnail and the existing photo viewer
 * (scripts/photo-viewer.ts). A temporary fixed "ghost" of the already-loaded thumbnail
 * travels between the two rectangles while the real images are hidden, so the photo is
 * never shown twice; it is removed as soon as it lands. Without a visible thumbnail,
 * or with reduced motion, the viewer keeps its plain fade.
 */
import { motion, motionFeatures, prefersReducedMotion } from "../../lib/motion/config";

function visibleImage(origin: HTMLElement | null | undefined) {
  const img = origin instanceof HTMLImageElement ? origin : origin?.querySelector<HTMLImageElement>("img");
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  const rect = img.getBoundingClientRect();
  const onScreen = rect.width > 8 && rect.height > 8 && rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  return onScreen ? { img, rect } : null;
}

function makeGhost(src: string, rect: DOMRect, radius: string) {
  const ghost = document.createElement("div");
  ghost.className = "motion-viewer-ghost";
  ghost.setAttribute("aria-hidden", "true");
  const img = document.createElement("img");
  img.alt = "";
  img.src = src;
  img.draggable = false;
  ghost.appendChild(img);
  Object.assign(ghost.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: radius,
  });
  document.body.appendChild(ghost);
  return ghost;
}

const enabled = () => motionFeatures.photoTransitions && !prefersReducedMotion();

/** Thumbnail → viewer. Returns a cancel function (used if the viewer closes mid-flight). */
export function animateViewerOpen(frame: HTMLElement, origin: HTMLElement | null | undefined): () => void {
  const noop = () => {};
  if (!enabled()) return noop;
  const source = visibleImage(origin);
  const to = frame.getBoundingClientRect();
  if (!source || to.width === 0 || to.height === 0) return noop;
  const ghost = makeGhost(source.img.currentSrc || source.img.src, source.rect, getComputedStyle(source.img).borderRadius);
  const frameRadius = getComputedStyle(frame).borderRadius;
  frame.style.visibility = "hidden";
  source.img.style.visibility = "hidden";

  const finish = () => {
    frame.style.visibility = "";
    source.img.style.visibility = "";
    animation.cancel();
    ghost.remove();
  };
  const animation = ghost.animate(
    [{ left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px`, borderRadius: frameRadius }],
    { duration: 460, easing: motion.ease.shared, fill: "forwards" },
  );
  animation.onfinish = finish;
  return finish;
}

/** Viewer → thumbnail. Returns false when it cannot run (the caller keeps the plain fade). */
export function animateViewerClose(frame: HTMLElement, shown: HTMLImageElement, target: HTMLElement | null | undefined): boolean {
  if (!enabled()) return false;
  const destination = visibleImage(target);
  const from = frame.getBoundingClientRect();
  const src = shown.complete && shown.naturalWidth > 0 ? shown.currentSrc || shown.src : destination?.img.currentSrc;
  if (!destination || !src || from.width === 0) return false;
  const ghost = makeGhost(src, from, getComputedStyle(frame).borderRadius);
  frame.style.visibility = "hidden";
  destination.img.style.visibility = "hidden";
  const { left, top, width, height } = destination.rect;
  ghost.animate(
    [{ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, borderRadius: getComputedStyle(destination.img).borderRadius }],
    { duration: 400, easing: motion.ease.shared, fill: "forwards" },
  ).onfinish = () => {
    destination.img.style.visibility = "";
    ghost.remove();
  };
  return true;
}
