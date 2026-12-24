import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Camera } from "@/components/icons/f7";
import type { AppId } from "../dock/dock.config";
import { SpotifyDesktopPlayer } from "./SpotifyDesktopPlayer";
import { NetflixDesktopWidget } from "./NetflixDesktopWidget";
import { PhotosDesktopWidget } from "./PhotosDesktopWidget";
import { WorkspaceDesktopWidget } from "./WorkspaceDesktopWidget";
import { NotesDesktopWidget } from "./NotesDesktopWidget";
import { NIKON_RECIPES } from "../../data/nikon-recipes";

interface DesktopWidgetProps {
  id: AppId;
  title: string;
  zIndex: number;
  index: number;
  /** Pin Mode column slot (0 = top). When set, a plain click moves the app to the centre. */
  slot?: number;
  onFocus: () => void;
  onUnpin: () => void;
  /** Open the app at a specific URL (e.g. one note) instead of where it was. */
  onOpenUrl?: (url: string) => void;
  onClose: () => void;
}

function getWidgetSlotPos(id: AppId, index: number, measuredWidth?: number, slot?: number) {
  const gap = 16;
  if (typeof window === "undefined") return { x: gap, y: gap };
  // Portrait screens (desktop.styles.css): the column turns into a row of three
  // under the pinned window, to the right of the dock.
  if (window.innerWidth >= 1024 && window.innerHeight >= window.innerWidth) {
    const columns: Partial<Record<AppId, number>> = { netflix: 0, spotify: 1, photos: 2, workspace: 2 };
    const column = slot !== undefined && slot >= 0 ? Math.min(slot, 2) : columns[id];
    if (column !== undefined) {
      const left = 60;
      const slotW = (window.innerWidth - left - gap * 3) / 3;
      const rowH = Math.min(380, Math.max(260, window.innerHeight * 0.24));
      return { x: left + column * (slotW + gap), y: window.innerHeight - gap - rowH };
    }
  }
  const width = measuredWidth ?? Math.min(480, window.innerWidth - 32);
  const slotH = Math.max(210, (window.innerHeight - gap * 4) / 3);
  const x = Math.max(gap, window.innerWidth - gap - width);

  let y = gap;
  if (slot !== undefined && slot >= 0) {
    y = gap + (slotH + gap) * Math.min(slot, 2);
  } else if (id === "netflix") {
    y = gap;
  } else if (id === "spotify") {
    y = gap + slotH + gap;
  } else if (id === "photos" || id === "workspace") {
    y = gap + (slotH + gap) * 2;
  } else {
    const size = 320;
    const rows = Math.max(1, Math.floor((window.innerHeight - 40) / (size + gap)));
    y = gap + (index % rows) * (size + gap);
  }

  return {
    x,
    y: Math.min(y, Math.max(gap, window.innerHeight - slotH - gap)),
  };
}

const DRAG_THRESHOLD = 4;
const EDGE = 8;
const posKey = (id: AppId) => `desktop-widget-pos-v1:${id}`;

function readSavedPos(id: AppId): { x: number; y: number } | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(posKey(id)) ?? "null");
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) return saved;
  } catch {}
  return null;
}

/** Keeps a dragged widget fully on screen. */
function clampPos(pos: { x: number; y: number }, el: HTMLElement | null) {
  const rect = el?.getBoundingClientRect();
  const w = rect?.width ?? 316;
  const h = rect?.height ?? 316;
  return {
    x: Math.min(Math.max(EDGE, pos.x), Math.max(EDGE, window.innerWidth - w - EDGE)),
    y: Math.min(Math.max(EDGE, pos.y), Math.max(EDGE, window.innerHeight - h - EDGE)),
  };
}

export function DesktopWidget({ id, title, zIndex, index, slot, onFocus, onUnpin, onOpenUrl }: DesktopWidgetProps) {
  // Free widgets (not in a Pin Mode slot) can be dragged; their spot is kept for the session.
  const isDraggable = slot === undefined;
  const draggedPosRef = useRef<{ x: number; y: number } | null>(
    typeof window !== "undefined" && isDraggable ? readSavedPos(id) : null,
  );
  const [pos, setPos] = useState(() => draggedPosRef.current ?? getWidgetSlotPos(id, index, undefined, slot));
  const [isDragging, setIsDragging] = useState(false);
  const [itemIndex, setItemIndex] = useState(0);
  const widgetRef = useRef<HTMLElement>(null);

  const computePos = useCallback(() => {
    if (isDraggable && draggedPosRef.current) {
      setPos(clampPos(draggedPosRef.current, widgetRef.current));
      return;
    }
    const measuredWidth = widgetRef.current?.getBoundingClientRect().width;
    setPos(getWidgetSlotPos(id, index, measuredWidth, slot));
  }, [id, index, isDraggable, slot]);

  useEffect(() => {
    computePos();
    window.addEventListener("resize", computePos);
    return () => window.removeEventListener("resize", computePos);
  }, [computePos]);

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    onFocus();
    if (!isDraggable || event.button !== 0 || !event.isPrimary) return;
    const target = event.target as HTMLElement;
    // Leave controls that use the pointer themselves alone.
    if (target.closest("input, textarea, select, [role='slider'], [data-widget-scroll]")) return;

    const startX = event.clientX;
    const startY = event.clientY;
    const origin = { ...pos };
    let dragging = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        dragging = true;
        setIsDragging(true);
      }
      e.preventDefault();
      const next = clampPos({ x: origin.x + dx, y: origin.y + dy }, widgetRef.current);
      draggedPosRef.current = next;
      setPos(next);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (!dragging) return;
      setIsDragging(false);
      try {
        sessionStorage.setItem(posKey(id), JSON.stringify(draggedPosRef.current));
      } catch {}
      // A drag that ends over a note/button must not also open it.
      const swallowClick = (clickEvent: MouseEvent) => {
        clickEvent.stopPropagation();
        clickEvent.preventDefault();
      };
      window.addEventListener("click", swallowClick, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallowClick, { capture: true }), 0);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };
  const renderBody = () => {
    if (id === "spotify") return <SpotifyDesktopPlayer />;
    if (id === "netflix") return <NetflixDesktopWidget onOpen={onUnpin} />;
    if (id === "photos") return <PhotosDesktopWidget onOpen={onUnpin} />;
    if (id === "workspace") return <WorkspaceDesktopWidget onOpen={onUnpin} />;
    if (id === "notes") return <NotesDesktopWidget onOpen={onUnpin} onOpenUrl={onOpenUrl} />;
    if (id === "photoshop") {
      const recipe = NIKON_RECIPES[itemIndex % NIKON_RECIPES.length];
      return (
        <div className="dw-card dw-card--recipe">
          <div className="dw-topline"><span><Camera size={16} /> Color Lab</span><span className="dw-counter">Nikon recipes</span></div>
          <button className="dw-recipe-preview" style={{ background: recipe.accentGradient }} onClick={onUnpin} aria-label={`Open ${recipe.name} in Color Lab`}><span className="dw-recipe-orb" /><span className="dw-recipe-tag">{recipe.editorialTags.join(" · ")}</span></button>
          <div className="dw-bottomline"><div className="dw-caption"><div className="dw-title">{recipe.name}</div><div className="dw-sub">By {recipe.creator}</div></div><div className="dw-nav"><button className="dw-control" aria-label="Previous recipe" onClick={() => setItemIndex(i => (i - 1 + NIKON_RECIPES.length) % NIKON_RECIPES.length)}><ChevronLeft size={20} /></button><button className="dw-control" aria-label="Next recipe" onClick={() => setItemIndex(i => (i + 1) % NIKON_RECIPES.length)}><ChevronRight size={20} /></button></div></div>
        </div>
      );
    }
    return <div className="dw-card dw-card--recipe"><div className="dw-title">{title}</div><button className="dw-text-link" onClick={onUnpin}>Open window <Maximize2 size={14} /></button></div>;
  };

  return (
    <aside ref={widgetRef} className={`desktop-widget desktop-widget--${id}${isDraggable ? " is-draggable" : ""}${isDragging ? " is-dragging" : ""}`} style={{ zIndex, transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }} onPointerDown={handlePointerDown} onFocus={onFocus} onClick={slot !== undefined ? e => { if (!(e.target as HTMLElement).closest("button, a, input, [data-widget-scroll]")) onUnpin(); } : undefined} onDoubleClick={slot === undefined ? e => { if (!(e.target as HTMLElement).closest("button, a, [data-widget-scroll]")) onUnpin(); } : undefined} data-pin-slot={slot} aria-label={`${title} widget`}>
      <div
        className="dw-widget-motion"
        style={{ animationDelay: `${index * 45}ms` }}
      >
        {renderBody()}
      </div>
    </aside>
  );
}
