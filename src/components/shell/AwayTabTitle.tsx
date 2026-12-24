"use client";

import { useEffect } from "react";

const AWAY_TITLE = "👀 Hey...";
const ACTIVE_ICON = "/favicon-smile.png";
const AWAY_ICON = "/favicon-wave.png";

/** Put a fresh <link> in place: some browsers ignore an href change on the old one. */
const setFavicon = (href: string) => {
  const link = document.querySelector<HTMLLinkElement>("#site-favicon");
  if (!link || link.getAttribute("href") === href) return;
  const next = link.cloneNode() as HTMLLinkElement;
  next.setAttribute("href", href);
  link.replaceWith(next);
};

/** Swaps the tab title while the tab is hidden, and the favicon also while
 *  another window or app has focus.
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
      if (!document.hidden) return restore();
      if (savedTitle === null || document.title !== awayTitle) savedTitle = document.title;
      awayTitle = (event instanceof CustomEvent && event.detail) ||
        document.querySelector<HTMLElement>("[data-away-title]")?.dataset.awayTitle || AWAY_TITLE;
      document.title = awayTitle;
    };

    // hasFocus() stays true when focus moves into one of our app iframes, but only
    // settles after the blur event, hence the timeout.
    const updateIcon = () => {
      window.setTimeout(() => {
        setFavicon(document.hidden || !document.hasFocus() ? AWAY_ICON : ACTIVE_ICON);
      });
    };

    // Fetch the waving icon now, so it is ready the moment the tab is hidden.
    new Image().src = AWAY_ICON;
    document.addEventListener("visibilitychange", update);
    document.addEventListener("visibilitychange", updateIcon);
    window.addEventListener("blur", updateIcon);
    window.addEventListener("focus", updateIcon);
    document.addEventListener("app:away-title", update);
    document.addEventListener("app:page-load", restore);
    return () => {
      document.removeEventListener("visibilitychange", update);
      document.removeEventListener("visibilitychange", updateIcon);
      window.removeEventListener("blur", updateIcon);
      window.removeEventListener("focus", updateIcon);
      document.removeEventListener("app:away-title", update);
      document.removeEventListener("app:page-load", restore);
      restore();
      setFavicon(ACTIVE_ICON);
    };
  }, []);

  return null;
}
