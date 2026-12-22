"use client";

import { useEffect } from "react";

const AWAY_TITLE = "👀 Hey...";

/** Swaps the browser-tab title while the visitor is on another tab, and puts it back on return. */
export default function AwayTabTitle() {
  useEffect(() => {
    let savedTitle: string | null = null;

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (document.title !== AWAY_TITLE) savedTitle = document.title;
        document.title = AWAY_TITLE;
      } else if (savedTitle !== null) {
        // Only restore if nothing else changed the title while the tab was hidden.
        if (document.title === AWAY_TITLE) document.title = savedTitle;
        savedTitle = null;
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (savedTitle !== null && document.title === AWAY_TITLE) document.title = savedTitle;
    };
  }, []);

  return null;
}
