"use client";

import * as React from "react";
import { motion, motionFeatures, prefersReducedMotion, stopTweens, tween } from "@/lib/motion/config";

const FIRST_RESULTS = 6;

/**
 * Motion for a cmdk list. Render it as the first child of <CommandList>.
 *  - The first few results rise in once when the list appears (typing is never blocked).
 *  - A single highlight layer slides to the selected result. It has the selected item's
 *    own background and radius, so at rest the list looks exactly as before; the item's
 *    background is handed to the layer while it is placed.
 */
export function CommandMotion() {
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const layer = ref.current;
    const sizer = layer?.parentElement;
    if (!layer || !sizer || !motionFeatures.commandPalette) return;
    const root = sizer.closest<HTMLElement>("[cmdk-root]");
    let placed = false;

    const update = () => {
      const item = sizer.querySelector<HTMLElement>('[cmdk-item][data-selected="true"]');
      if (!item) {
        root?.removeAttribute("data-motion-highlight");
        stopTweens(layer);
        layer.style.opacity = "0";
        placed = false;
        return;
      }
      const itemRect = item.getBoundingClientRect();
      const sizerRect = sizer.getBoundingClientRect();
      const box = {
        translate: `${itemRect.left - sizerRect.left}px ${itemRect.top - sizerRect.top}px`,
        width: `${itemRect.width}px`,
        height: `${itemRect.height}px`,
        opacity: "1",
      };
      stopTweens(layer);
      if (!placed || prefersReducedMotion()) {
        Object.assign(layer.style, box);
        placed = true;
      } else {
        tween(layer, box, { duration: 0.15, ease: motion.ease.smooth });
      }
      root?.setAttribute("data-motion-highlight", "");
    };

    const entrance = () => {
      if (prefersReducedMotion()) return;
      const items = Array.from(sizer.querySelectorAll<HTMLElement>("[cmdk-item]")).slice(0, FIRST_RESULTS);
      if (items.length === 0) return;
      items.forEach((item, index) =>
        item.animate([{ opacity: 0, translate: "0 4px" }, { opacity: 1, translate: "0 0" }], {
          duration: 200,
          easing: motion.ease.standard,
          delay: index * 20,
          fill: "backwards",
        }),
      );
    };

    const observer = new MutationObserver(update);
    observer.observe(sizer, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-selected"] });
    const resize = new ResizeObserver(() => {
      placed = false;
      update();
    });
    resize.observe(sizer);

    entrance();
    update();

    return () => {
      observer.disconnect();
      resize.disconnect();
      stopTweens(layer);
      root?.removeAttribute("data-motion-highlight");
    };
  }, []);

  return <span ref={ref} aria-hidden="true" className="motion-command-highlight rounded-md bg-accent" />;
}
