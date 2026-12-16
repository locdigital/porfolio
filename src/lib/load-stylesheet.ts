/**
 * On-demand stylesheets for lazily loaded features (e.g. the MapLibre map).
 * Links are appended to the end of <head> so their rules win over earlier bundles.
 */
const pending = new Map<string, Promise<void>>();

function findStylesheet(href: string): HTMLLinkElement | undefined {
  return Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).find(
    (link) => link.getAttribute("href") === href,
  );
}

function whenApplied(link: HTMLLinkElement): Promise<void> {
  if (link.sheet) return Promise.resolve();
  return new Promise((resolve) => {
    // Resolve on error as well: unstyled content beats a feature that never opens.
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener("error", () => resolve(), { once: true });
  });
}

export function loadStylesheet(href: string): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  const existing = findStylesheet(href);
  if (existing) return whenApplied(existing);
  const cached = pending.get(href);
  if (cached) return cached;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
  const promise = whenApplied(link);
  pending.set(href, promise);
  return promise;
}
