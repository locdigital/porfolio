/**
 * Shared-element transition for album names in Photos.
 *
 *   /photos (Albums) ──click──▶ /photos/<album>   the folder name flies into the album title
 *   /photos/<album>  ──back───▶ /photos           the title flies back to its folder name
 *   /photos/<album>  ──related─▶ /photos/<other>   the related card name becomes the title
 *
 * Sources and destinations share a data-motion-share key. Navigation itself is never
 * delayed: the source is measured on click (or on popstate, before the old page is
 * replaced) and the flight starts once the destination has rendered. A temporary clone
 * travels while the real destination is hidden, then the clone is removed. If no
 * destination appears in time, nothing is forced and the page keeps its normal entrance.
 */
import { motion, motionFeatures, prefersReducedMotion } from "../../lib/motion/config";
import { PAGE_EVENTS, onHistoryTraverse } from "../../lib/navigation";

type Source = {
  key: string;
  rect: DOMRect;
  fontSize: number;
  color: string;
  at: number;
};

const MAX_AGE_MS = 4000;
const WAIT_FOR_TARGET_MS = 900;

let pending: Source | null = null;
let active: (() => void) | null = null;

function capture(element: HTMLElement): Source | null {
  const key = element.dataset.motionShare;
  const rect = element.getBoundingClientRect();
  if (!key || rect.width === 0 || rect.bottom < 0 || rect.top > window.innerHeight) return null;
  const style = getComputedStyle(element);
  return { key, rect, fontSize: parseFloat(style.fontSize) || 16, color: style.color, at: performance.now() };
}

function currentAlbumTitle() {
  return document.querySelector<HTMLElement>("#main-content .photo-introduction [data-motion-share]");
}

function isVisible(element: HTMLElement) {
  if (element.getClientRects().length === 0) return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
}

function fly(source: Source, target: HTMLElement) {
  const main = document.getElementById("main-content");
  const rect = target.getBoundingClientRect();
  const style = getComputedStyle(target);
  const clone = document.createElement("span");
  clone.className = "motion-shared-text";
  clone.setAttribute("aria-hidden", "true");
  clone.textContent = target.textContent;
  Object.assign(clone.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    fontStyle: style.fontStyle,
    letterSpacing: style.letterSpacing,
    lineHeight: style.lineHeight,
  });
  document.body.appendChild(clone);
  target.style.visibility = "hidden";

  const finish = () => {
    animation.cancel();
    clone.remove();
    target.style.visibility = "";
    main?.removeAttribute("data-motion-shared");
    if (active === finish) active = null;
  };
  const animation = clone.animate(
    [
      {
        translate: `${source.rect.left - rect.left}px ${source.rect.top - rect.top}px`,
        scale: String(source.fontSize / (parseFloat(style.fontSize) || source.fontSize)),
        color: source.color,
      },
      { translate: "0 0", scale: "1", color: style.color },
    ],
    { duration: 520, easing: motion.ease.shared, fill: "forwards" },
  );
  animation.onfinish = finish;
  active = finish;
}

function land() {
  const source = pending;
  pending = null;
  active?.();
  if (!source || performance.now() - source.at > MAX_AGE_MS || prefersReducedMotion()) return;
  const main = document.getElementById("main-content");
  if (!main) return;
  const selector = `[data-motion-share="${CSS.escape(source.key)}"]`;

  // The album title renders with the page; the Albums list appears once its data is ready.
  main.setAttribute("data-motion-shared", "");
  const started = performance.now();
  const attempt = () => {
    const target = main.querySelector<HTMLElement>(selector);
    if (target && isVisible(target)) {
      fly(source, target);
      return;
    }
    if (performance.now() - started < WAIT_FOR_TARGET_MS) requestAnimationFrame(attempt);
    else main.removeAttribute("data-motion-shared");
  };
  attempt();
}

export function initSharedTitles() {
  if (!motionFeatures.photoTransitions) return;

  document.addEventListener(
    "click",
    (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.origin !== location.origin || (link.target && link.target !== "_self")) return;
      const source = link.querySelector<HTMLElement>("[data-motion-share]");
      if (source) {
        pending = capture(source);
        return;
      }
      // A plain link back to the library from an album page: return the title to its folder.
      const title = currentAlbumTitle();
      if (title && link.pathname === "/photos") pending = capture(title);
    },
    { capture: true },
  );

  // Back/Forward: measured while the album page is still on screen.
  onHistoryTraverse(() => {
    const title = currentAlbumTitle();
    pending = title ? capture(title) : null;
  });

  document.addEventListener(PAGE_EVENTS.afterSwap, land);
}
