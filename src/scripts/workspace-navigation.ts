/**
 * Navigation behaviour inside the host window's own scroll container
 * ([data-workspace-scroll]), which the browser and Next.js do not manage:
 *  - new pages start at the top (or at their #hash target);
 *  - Back/Forward restore the position that URL was left at;
 *  - focus moves to the new content for keyboard and screen-reader users.
 * Also runs the small per-page layout fixes that used to run after a page swap.
 */
import { shuffleGearGrid } from "../lib/gear-shuffle";
import { PAGE_EVENTS, onHistoryTraverse } from "../lib/navigation";

type ScrollPosition = { top: number; left: number };
type ScrollPositions = Record<string, ScrollPosition>;

const STORAGE_KEY = "workspace-scroll-positions-v1";
const positions = new Map<string, ScrollPositions>();
let traversing = false;
let activeKey = entryKey();

/** Scroll positions are remembered per URL. */
function entryKey() {
  return `${location.pathname}${location.search}`;
}

try {
  const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Record<string, ScrollPositions> | null;
  if (saved) for (const [key, value] of Object.entries(saved)) positions.set(key, value);
} catch {
  // Scroll memory is optional.
}

function scrollports() {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-workspace-scroll]"));
}

function rememberScroll(key = activeKey) {
  const snapshot: ScrollPositions = {};
  for (const element of scrollports()) {
    if (element.id) snapshot[element.id] = { top: element.scrollTop, left: element.scrollLeft };
  }
  positions.set(key, snapshot);
  while (positions.size > 80) {
    const oldest = positions.keys().next();
    if (oldest.done) break;
    positions.delete(oldest.value);
  }
}

function persist() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(positions)));
  } catch {
    // Ignore quota or privacy-mode failures.
  }
}

function restoreScroll(key: string) {
  const snapshot = positions.get(key);
  if (!snapshot) return false;
  for (const element of scrollports()) {
    const position = element.id ? snapshot[element.id] : undefined;
    if (position) element.scrollTo({ ...position, behavior: "instant" });
  }
  return true;
}

function hashTarget(hash: string) {
  if (!hash) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

function fitAutoFolders(main: HTMLElement) {
  const folders = Array.from(main.querySelectorAll<HTMLElement>(".gf-root[data-auto]"));
  const widths = folders.map((element) => element.clientWidth);
  folders.forEach((element, index) => {
    const width = widths[index];
    if (width > 0) element.style.setProperty("--gf-k", String(width / 340));
  });
}

// Track scroll continuously so the position is known before the DOM is replaced.
document.addEventListener(
  "scroll",
  (event) => {
    if (event.target instanceof HTMLElement && event.target.hasAttribute("data-workspace-scroll")) {
      rememberScroll();
    }
  },
  { capture: true, passive: true },
);

// Next.js renders a Back/Forward page before "popstate" fires; see onHistoryTraverse.
onHistoryTraverse(() => {
  traversing = true;
});

window.addEventListener("pagehide", () => {
  rememberScroll();
  persist();
});

// Inside an embedded Workspace window, Photos links open the Photos app in the parent
// desktop. The embedded Photos window itself navigates normally.
document.addEventListener(
  "click",
  (event) => {
    if (window.self === window.top || document.documentElement.dataset.desktopApp === "photos") return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (!link || link.origin !== location.origin || (link.target && link.target !== "_self")) return;
    if (link.pathname !== "/photos" && !link.pathname.startsWith("/photos/")) return;
    event.preventDefault();
    event.stopPropagation();
    window.parent.postMessage(
      { type: "desktop:open-app", id: "photos", url: `${link.pathname}${link.search}${link.hash}` },
      location.origin,
    );
  },
  { capture: true },
);

document.addEventListener(PAGE_EVENTS.afterSwap, () => {
  const wasTraversal = traversing;
  traversing = false;
  activeKey = entryKey();

  const target = hashTarget(location.hash);
  if (!wasTraversal || !restoreScroll(activeKey)) {
    if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    else for (const element of scrollports()) element.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  const main = document.getElementById("main-content");
  if (!main) return;
  shuffleGearGrid(main);
  fitAutoFolders(main);
  if (!main.querySelector(".app-route-fallback")) {
    const focusTarget = target?.matches("[data-motion-focus]") ? target : main;
    focusTarget.focus({ preventScroll: true });
  }
  rememberScroll();
});

// First load after a reload: return to where this history entry was left.
restoreScroll(activeKey);
