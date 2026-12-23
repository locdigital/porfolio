"use client";
import { useEffect } from "react";
import type { HostApp } from "@/lib/host-apps";

/**
 * Loads the plain DOM scripts for a host window once. They bind themselves to the
 * current page and re-bind on every "app:page-load" (see scripts/page-lifecycle.ts).
 */
export default function ClientScripts({ app }: { app: HostApp }) {
  useEffect(() => {
    void import("@/scripts/workspace-navigation");
    void import("@/scripts/scroll-reveal");
    void import("@/scripts/motion");
    if (app === "workspace") void import("@/scripts/dashboard");
    else void import("@/scripts/photos-window");
  }, [app]);
  return null;
}
