"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { navigate, PAGE_EVENTS, registerRouter, resolvePendingNavigations } from "@/lib/navigation";
import { hostWindowStorageKey, readHostWindowState } from "@/lib/host-window-state";

const isPhotosPath = (pathname: string) => pathname === "/photos" || pathname.startsWith("/photos/");

/** The first element inside the host window's content area: replaced on every real navigation. */
function currentPageNode() {
  return document.querySelector("#main-content > *");
}

/**
 * Bridges Next.js routing to the DOM scripts: registers the router for navigate(),
 * keeps <html> app attributes in sync, and fires the app:* page lifecycle events
 * after each navigation has committed.
 */
export default function RouteEvents() {
  const router = useRouter();
  const pathname = usePathname();
  const lastPage = useRef<Element | null>(null);
  const lastApp = useRef<string | null>(null);

  useEffect(() => {
    registerRouter(router);
    return () => registerRouter(null);
  }, [router]);

  // Plain <a> elements (Markdown, HTML strings, script-built cards) navigate client-side
  // too, as they did under the old router. next/link handles its own clicks first.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.hasAttribute("download") || link.dataset.reload !== undefined) return;
      if (link.target && link.target !== "_self") return;
      if (link.origin !== location.origin) return;
      if (/\.[a-z0-9]{2,5}$/i.test(link.pathname) || link.pathname.startsWith("/api/")) return;
      // Same page, different hash: let the browser jump.
      if (link.pathname === location.pathname && link.search === location.search && link.hash) return;
      event.preventDefault();
      void navigate(`${link.pathname}${link.search}${link.hash}`);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const app = isPhotosPath(pathname) ? "photos" : "workspace";
    const previousApp = lastApp.current;
    lastApp.current = app;

    root.dataset.desktopApp = app;
    root.toggleAttribute("data-standalone-photos", app === "photos");
    document.body.classList.toggle("photos-standalone-body", app === "photos");
    root.classList.toggle("mobile-lite", app !== "photos" && matchMedia("(max-width: 768px)").matches);

    if (previousApp && previousApp !== app && !root.classList.contains("is-embedded-window")) {
      // Switching host apps opens the other window fresh, keeping only its maximized state.
      const { maximized } = readHostWindowState(sessionStorage, app);
      try {
        sessionStorage.setItem(hostWindowStorageKey(app), JSON.stringify({ closed: false, minimized: false, maximized }));
      } catch {
        // Window state is optional when storage is unavailable.
      }
      root.classList.remove("window-closed", "window-minimized");
      root.classList.toggle("window-maximized", maximized);
      document.querySelector(".mac-window-container")?.setAttribute("data-workspace-window-enter", "");
    }

    const page = currentPageNode();
    if (lastPage.current === null) {
      // First render: the DOM scripts start themselves when they load.
      lastPage.current = page;
      return;
    }
    // history.replaceState() from the desktop shell changes the URL without a new page.
    if (page === lastPage.current) {
      resolvePendingNavigations();
      return;
    }
    lastPage.current = page;
    document.dispatchEvent(new Event(PAGE_EVENTS.beforeSwap));
    document.dispatchEvent(new Event(PAGE_EVENTS.afterSwap));
    document.dispatchEvent(new Event(PAGE_EVENTS.pageLoad));
    resolvePendingNavigations();
  }, [pathname]);

  return null;
}
