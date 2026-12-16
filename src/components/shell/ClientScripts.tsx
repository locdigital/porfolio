"use client";
import { useEffect } from "react";

/**
 * Loads the plain DOM scripts for a host window once. They bind themselves to the
 * current page and re-bind on every "app:page-load" (see scripts/page-lifecycle.ts).
 */
export default function ClientScripts({ app }: { app: "workspace" | "photos" }) {
  useEffect(() => {
    void import("@/scripts/workspace-navigation");
    void import("@/scripts/scroll-reveal");
    if (app === "workspace") void import("@/scripts/dashboard");
    else void import("@/scripts/photos-window");
  }, [app]);
  return null;
}
