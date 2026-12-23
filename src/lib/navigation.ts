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

type NavigationLike = {
  addEventListener: (type: "navigate", listener: (event: { navigationType: string }) => void) => void;
};

/**
 * Runs `callback` when the visitor goes Back/Forward, while the previous page is still
 * in the DOM. Next.js renders a traversal before "popstate" fires, so the Navigation API's
 * "navigate" event is used where available; "popstate" (capture phase) is the fallback.
 */
export function onHistoryTraverse(callback: () => void) {
  if (typeof window === "undefined") return;
  const navigation = (window as Window & { navigation?: NavigationLike }).navigation;
  if (navigation?.addEventListener) {
    navigation.addEventListener("navigate", (event) => {
      if (event.navigationType === "traverse") callback();
    });
  } else {
    window.addEventListener("popstate", callback, { capture: true });
  }
}
