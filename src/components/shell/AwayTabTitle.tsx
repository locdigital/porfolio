"use client";

import { useEffect } from "react";

const AWAY_TITLE = "👀 Hey...";

/** Pages can supply a contextual away title and refresh it while the tab is hidden. */
export default function AwayTabTitle() {
  useEffect(() => {
    let savedTitle: string | null = null;
    let awayTitle = AWAY_TITLE;

    const restore = () => {
      if (savedTitle !== null && document.title === awayTitle) document.title = savedTitle;
      savedTitle = null;
    };
    const update = (event: Event) => {
      if (!document.hidden) return restore();
      if (savedTitle === null || document.title !== awayTitle) savedTitle = document.title;
      awayTitle = (event instanceof CustomEvent && event.detail) ||
        document.querySelector<HTMLElement>("[data-away-title]")?.dataset.awayTitle || AWAY_TITLE;
      document.title = awayTitle;
    };

    document.addEventListener("visibilitychange", update);
    document.addEventListener("app:away-title", update);
    document.addEventListener("app:page-load", restore);
    return () => {
      document.removeEventListener("visibilitychange", update);
      document.removeEventListener("app:away-title", update);
      document.removeEventListener("app:page-load", restore);
      restore();
    };
  }, []);

  return null;
}
