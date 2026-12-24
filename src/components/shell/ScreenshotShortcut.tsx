"use client";

import { useEffect, useRef, useState } from "react";

type ToastState =
  | { status: "idle" }
  | { status: "capturing" }
  | { status: "copied" }
  | { status: "saved"; filename: string }
  | { status: "error" };

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.closest("[contenteditable='true'], [role='textbox']")) return true;
  return false;
}

function buildFilename(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    "-",
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join("");
  return `loc-digital-${stamp}.png`;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to read blob as data URL"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("FileReader error"));
    reader.readAsDataURL(blob);
  });
}

async function fetchCrossOriginAsDataUrl(url: string): Promise<string | false> {
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.protocol !== "https:" || parsed.origin === window.location.origin) {
      return false;
    }
    const res = await fetch(`/api/screenshot-proxy?url=${encodeURIComponent(parsed.toString())}`);
    if (!res.ok) return false;
    const blob = await res.blob();
    return await blobToDataUrl(blob);
  } catch {
    return false;
  }
}

export default function ScreenshotShortcut() {
  const [toast, setToast] = useState<ToastState>({ status: "idle" });
  const [flashing, setFlashing] = useState(false);
  const capturingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const captureBlob = async (): Promise<Blob> => {
      const { domToBlob } = await import("modern-screenshot");
      const blob = await domToBlob(document.body, {
        type: "image/png",
        width: window.innerWidth,
        height: window.innerHeight,
        scale: Math.min(window.devicePixelRatio || 2, 2),
        fetchFn: fetchCrossOriginAsDataUrl,
        filter: (node) =>
          !(node instanceof HTMLElement && node.dataset.screenshotIgnore === "true"),
      });
      if (!blob) {
        throw new Error("Failed to render screenshot blob");
      }
      return blob;
    };

    const handleKeyDown = async (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "p") return;
      if (isEditableTarget(event.target)) return;
      if (capturingRef.current) return;

      event.preventDefault();
      capturingRef.current = true;
      clearTimer();
      setToast({ status: "capturing" });

      const blobPromise = captureBlob();

      try {
        const canWriteClipboard =
          typeof navigator !== "undefined" &&
          typeof navigator.clipboard?.write === "function" &&
          typeof ClipboardItem !== "undefined";

        if (canWriteClipboard) {
          // Pass the Promise<Blob> directly so Safari/Chrome keep user-gesture activation.
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blobPromise }),
          ]);
          setFlashing(true);
          window.setTimeout(() => setFlashing(false), 220);
          setToast({ status: "copied" });
        } else {
          const blob = await blobPromise;
          setFlashing(true);
          window.setTimeout(() => setFlashing(false), 220);
          const filename = buildFilename();
          downloadBlob(blob, filename);
          setToast({ status: "saved", filename });
        }
      } catch (clipboardError) {
        try {
          const blob = await blobPromise;
          setFlashing(true);
          window.setTimeout(() => setFlashing(false), 220);
          const filename = buildFilename();
          downloadBlob(blob, filename);
          setToast({ status: "saved", filename });
        } catch (captureError) {
          console.error("[ScreenshotShortcut] Capture failed:", clipboardError, captureError);
          setToast({ status: "error" });
        }
      } finally {
        capturingRef.current = false;
        timerRef.current = window.setTimeout(() => {
          setToast({ status: "idle" });
          timerRef.current = null;
        }, 2600);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimer();
    };
  }, []);

  const pasteHint =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)
      ? "⌘V"
      : "Ctrl+V";

  return (
    <>
      {flashing && (
        <div
          data-screenshot-ignore="true"
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99998,
            background: "#ffffff",
            opacity: 0.72,
            pointerEvents: "none",
            transition: "opacity 200ms ease-out",
          }}
        />
      )}

      {toast.status !== "idle" && (
        <div
          data-screenshot-ignore="true"
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: 18,
            right: 18,
            zIndex: 99999,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 14px",
            borderRadius: 999,
            background: "rgba(18, 18, 20, 0.86)",
            color: "#ffffff",
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: "-0.01em",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.22)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            pointerEvents: "none",
          }}
        >
          {toast.status === "capturing" && "Capturing screenshot…"}
          {toast.status === "copied" && `Screenshot copied — paste with ${pasteHint}`}
          {toast.status === "saved" && `Screenshot saved (${toast.filename})`}
          {toast.status === "error" && "Could not capture screenshot"}
        </div>
      )}
    </>
  );
}
