"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { dashboardShots } from "../../data/playah-results";
import { ChevronLeft, ChevronRight } from "../icons/phosphor";

const DRAG_THRESHOLD = 5;

/** Horizontal screenshot strip. Touch and trackpad scroll natively; a mouse can drag it or use the arrows. */
export default function PlayahShots() {
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });
  const strip = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ previous: false, next: false });

  useEffect(() => {
    const element = strip.current;
    if (!element) return;
    const update = () => {
      const previous = element.scrollLeft > 1;
      const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
      setCanScroll((current) =>
        current.previous === previous && current.next === next ? current : { previous, next },
      );
    };
    update();
    // Screenshots are lazy-loaded, but their width/height attributes reserve the space up front.
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  /** Scrolls to the start of the neighbouring screenshot. */
  const step = (direction: 1 | -1) => {
    const element = strip.current;
    if (!element) return;
    const origin = element.getBoundingClientRect().left;
    const offsets = [...element.children].map((child) => child.getBoundingClientRect().left - origin);
    const target =
      direction === 1 ? offsets.find((offset) => offset > 1) : offsets.filter((offset) => offset < -1).pop();
    if (target === undefined) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: target, behavior: reduced ? "auto" : "smooth" });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current.moved = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { active: true, moved: false, startX: event.clientX, startScroll: event.currentTarget.scrollLeft };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state.active) return;
    const distance = event.clientX - state.startX;
    if (!state.moved && Math.abs(distance) > DRAG_THRESHOLD) {
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "true";
    }
    if (state.moved) event.currentTarget.scrollLeft = state.startScroll - distance;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    drag.current.active = false;
    delete event.currentTarget.dataset.dragging;
  };

  // A drag that ends over a screenshot must not open it.
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!drag.current.moved) return;
    event.preventDefault();
    event.stopPropagation();
    drag.current.moved = false;
  };

  return (
    <div className="playah-carousel">
      <div
        ref={strip}
        className="playah-shots"
        role="region"
        aria-label="Dashboard screenshots"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={(event) => {
          if (!drag.current.moved) endDrag(event);
        }}
        onClickCapture={onClickCapture}
      >
        {dashboardShots.map((shot) => (
          <figure key={shot.src} className="playah-shot">
            <a href={shot.src} target="_blank" rel="noopener noreferrer" draggable={false}>
              <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" draggable={false} />
            </a>
            <figcaption>{shot.caption}</figcaption>
          </figure>
        ))}
      </div>
      <button
        type="button"
        className="playah-arrow playah-arrow--previous"
        aria-label="Previous screenshot"
        disabled={!canScroll.previous}
        onClick={() => step(-1)}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="playah-arrow playah-arrow--next"
        aria-label="Next screenshot"
        disabled={!canScroll.next}
        onClick={() => step(1)}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
