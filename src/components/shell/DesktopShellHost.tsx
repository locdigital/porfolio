"use client";
import dynamic from "next/dynamic";

// The dock and floating windows depend on the URL, sessionStorage and viewport, none of
// which the server knows (the root layout renders once for every route), so the shell
// renders in the browser only.
const DesktopShell = dynamic(() => import("@/components/desktop/DesktopShell").then((m) => m.DesktopShell), {
  ssr: false,
});

export default function DesktopShellHost() {
  return <DesktopShell />;
}
