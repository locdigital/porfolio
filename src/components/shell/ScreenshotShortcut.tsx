"use client";

import { useEffect, useRef, useState } from "react";

type ToastState =
  | { status: "idle" }
  | { status: "capturing" }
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

      try {
        const { domToPng } = await import("modern-screenshot");
        const dataUrl = await domToPng(document.body, {
          width: window.innerWidth,
          height: window.innerHeight,
          scale: Math.min(window.devicePixelRatio || 2, 2),
          filter: (node) =>
            !(node instanceof HTMLElement && node.dataset.screenshotIgnore === "true"),
        });

        setFlashing(true);
        window.setTimeout(() => setFlashing(false), 220);

        const filename = buildFilename();
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();

        setToast({ status: "saved", filename });
      } catch (error) {
        console.error("[ScreenshotShortcut] Capture failed:", error);
        setToast({ status: "error" });
      } finally {
        capturingRef.current = false;
        timerRef.current = window.setTimeout(() => {
          setToast({ status: "idle" });
          timerRef.current = null;
        }, 2400);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimer();
    };
  }, []);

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
          {toast.status === "saved" && `Screenshot saved (${toast.filename})`}
          {toast.status === "error" && "Could not capture screenshot"}
        </div>
      )}
    </>
  );
}
