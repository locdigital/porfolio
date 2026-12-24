"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons/f7";

/** Titled, sideways-scrolling table frame. The arrows show only when the table is wider than the page. */
export default function MediaPlanTableFrame({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ previous: false, next: false });

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const update = () => {
      const previous = element.scrollLeft > 1;
      const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
      setCanScroll((current) =>
        current.previous === previous && current.next === next ? current : { previous, next },
      );
    };
    update();
    // Also fires when a hidden tab panel is opened.
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  const scroll = (direction: 1 | -1) => {
    const element = scroller.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The first column stays pinned, so only the rest of the width moves.
    const pinned = element.querySelector<HTMLElement>("thead th")?.offsetWidth ?? 0;
    element.scrollBy({ left: direction * (element.clientWidth - pinned) * 0.8, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="media-plan-frame">
      <div className="media-plan-frame-head">
        <h3 id={titleId}>{title}</h3>
        {(canScroll.previous || canScroll.next) && (
          <div className="media-plan-arrows">
            <button type="button" aria-label={`Scroll ${title} left`} disabled={!canScroll.previous} onClick={() => scroll(-1)}>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" aria-label={`Scroll ${title} right`} disabled={!canScroll.next} onClick={() => scroll(1)}>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <div ref={scroller} className="media-plan-scroll" data-scrolled={canScroll.previous || undefined} role="region" aria-labelledby={titleId} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
