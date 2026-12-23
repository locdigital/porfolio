/**
 * Global notifications, shown as a small "Dynamic Island" pill at the top centre
 * (src/scripts/motion/dynamic-island.ts, loaded on first use).
 *
 *   notify({ type: "success", message: "Email copied!" });
 *
 * Only call it after an action has really succeeded (or failed): it never guesses.
 */
import { motionFeatures } from "./motion/config";

export type NotifyType = "success" | "error" | "info" | "warning";

export interface NotifyOptions {
  type?: NotifyType;
  message: string;
  /** Milliseconds on screen. Defaults: 2200 for confirmations, 4000 for errors. */
  duration?: number;
}

export const NOTIFY_MESSAGES = {
  emailCopied: "Email copied!",
  emailCopyFailed: "Couldn't copy email.",
  linkCopied: "Link copied!",
  linkCopyFailed: "Couldn't copy link.",
  shared: "Shared!",
  generic: "Something went wrong.",
} as const;

export function notify(options: NotifyOptions) {
  if (typeof window === "undefined" || !motionFeatures.dynamicIsland || !options.message) return;
  void import("../scripts/motion/dynamic-island").then(({ showIsland }) => showIsland(options));
}

/** Copies text to the clipboard; resolves true only when the browser confirms the write. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path (e.g. insecure context, denied permission).
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}
