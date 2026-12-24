"use client";

import { useEffect } from "react";

const AWAY_TITLE = "👀 Hey...";
const ACTIVE_ICON = "/favicon-smile.png";
const AWAY_ICON = "/favicon-wave.png";

const setFavicon = (href: string) =>
  document.querySelector<HTMLLinkElement>("#site-favicon")?.setAttribute("href", href);

/** Swaps the tab title and favicon while the tab is hidden.
 *  Pages can supply a contextual away title and refresh it while away. */
export default function AwayTabTitle() {
  useEffect(() => {
    let savedTitle: string | null = null;
    let awayTitle = AWAY_TITLE;

    const restore = () => {
      if (savedTitle !== null && document.title === awayTitle) document.title = savedTitle;
      savedTitle = null;
    };
    const update = (event: Event) => {
      setFavicon(document.hidden ? AWAY_ICON : ACTIVE_ICON);
      if (!document.hidden) return restore();
      if (savedTitle === null || document.title !== awayTitle) savedTitle = document.title;
      awayTitle = (event instanceof CustomEvent && event.detail) ||
        document.querySelector<HTMLElement>("[data-away-title]")?.dataset.awayTitle || AWAY_TITLE;
      document.title = awayTitle;
    };

    // Fetch the waving icon now, so it is ready the moment the tab is hidden.
    new Image().src = AWAY_ICON;
    document.addEventListener("visibilitychange", update);
    document.addEventListener("app:away-title", update);
    document.addEventListener("app:page-load", restore);
    return () => {
      document.removeEventListener("visibilitychange", update);
      document.removeEventListener("app:away-title", update);
      document.removeEventListener("app:page-load", restore);
      restore();
      setFavicon(ACTIVE_ICON);
    };
  }, []);

  return null;
}
