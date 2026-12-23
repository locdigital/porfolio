/**
 * Apps that own a host window (a route group with its own layout): the page you land on
 * renders inside one of these. Every other dock app opens as a floating window.
 * The boot script (components/shell/boot-script.ts) repeats these path rules inline.
 */
export type HostApp = "workspace" | "photos";

/** Host apps other than Workspace: each has its own route group and window. */
export const STANDALONE_HOST_APPS = ["photos"] as const;
export type StandaloneHostApp = (typeof STANDALONE_HOST_APPS)[number];

function normalize(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

function under(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function isPhotosPath(pathname: string): boolean {
  return under(normalize(pathname), "/photos");
}

export function getHostAppForPath(pathname: string): HostApp {
  if (isPhotosPath(pathname)) return "photos";
  return "workspace";
}

export function isStandaloneHostApp(app: string | undefined | null): app is StandaloneHostApp {
  return (STANDALONE_HOST_APPS as readonly string[]).includes(app ?? "");
}
