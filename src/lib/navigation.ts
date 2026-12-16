/**
 * Client-side navigation shared by the React shell and the plain DOM scripts.
 *
 * Next.js owns routing; this module exposes a router-agnostic `navigate()` and the
 * page lifecycle events the DOM scripts listen for:
 *   - "app:before-swap"  the previous page is about to be replaced
 *   - "app:after-swap"   the new page is in the DOM
 *   - "app:page-load"    the new page is ready (also fired once after first load)
 */
export const PAGE_EVENTS = {
  beforeSwap: "app:before-swap",
  afterSwap: "app:after-swap",
  pageLoad: "app:page-load",
} as const;

type NavigateOptions = { history?: "push" | "replace" | "auto" };
type Router = { push: (href: string) => void; replace: (href: string) => void };

let router: Router | null = null;
const pendingResolvers: Array<() => void> = [];

export function registerRouter(next: Router | null) {
  router = next;
}

/** Called by RouteEvents once a navigation has committed. */
export function resolvePendingNavigations() {
  while (pendingResolvers.length) pendingResolvers.shift()?.();
}

export function navigate(href: string, options: NavigateOptions = {}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin || !router) {
    window.location.assign(url.href);
    return Promise.resolve();
  }
  const target = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (target === current) return Promise.resolve();
  const done = new Promise<void>((resolve) => {
    pendingResolvers.push(resolve);
    // Same-path hash changes never re-render the route; don't leave callers waiting.
    window.setTimeout(resolve, 3000);
  });
  if (options.history === "replace") router.replace(target);
  else router.push(target);
  return done;
}
