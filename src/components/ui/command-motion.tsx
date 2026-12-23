"use client";

import * as React from "react";
import { gsapReady, loadGsap, motion, motionFeatures, prefersReducedMotion } from "@/lib/motion/config";

const FIRST_RESULTS = 6;

/**
 * Motion for a cmdk list. Render it as the first child of <CommandList>.
 *  - The first few results rise in once when the list appears (typing is never blocked).
 *  - A single highlight layer slides to the selected result. It has the selected item's
 *    own background and radius, so at rest the list looks exactly as before; the item's
 *    background is only handed to the layer once GSAP is ready.
 */
export function CommandMotion() {
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const layer = ref.current;
    const sizer = layer?.parentElement;
    if (!layer || !sizer || !motionFeatures.commandPalette) return;
    const root = sizer.closest<HTMLElement>("[cmdk-root]");
    let disposed = false;
    let placed = false;

    const update = () => {
      const gsap = gsapReady;
      const item = sizer.querySelector<HTMLElement>('[cmdk-item][data-selected="true"]');
      if (!gsap || !item) {
        root?.removeAttribute("data-motion-highlight");
        if (gsap) gsap.set(layer, { autoAlpha: 0 });
        placed = false;
        return;
      }
      const itemRect = item.getBoundingClientRect();
      const sizerRect = sizer.getBoundingClientRect();
      const box = {
        x: itemRect.left - sizerRect.left,
        y: itemRect.top - sizerRect.top,
        width: itemRect.width,
        height: itemRect.height,
      };
      if (!placed || prefersReducedMotion()) {
        gsap.killTweensOf(layer);
        gsap.set(layer, { ...box, autoAlpha: 1 });
        placed = true;
      } else {
        gsap.to(layer, { ...box, autoAlpha: 1, duration: 0.15, ease: motion.ease.smooth, overwrite: true });
      }
      root?.setAttribute("data-motion-highlight", "");
    };

    const entrance = () => {
      const gsap = gsapReady;
      if (!gsap || prefersReducedMotion()) return;
      const items = Array.from(sizer.querySelectorAll<HTMLElement>("[cmdk-item]")).slice(0, FIRST_RESULTS);
      if (items.length === 0) return;
      gsap.from(items, {
        opacity: 0,
        y: 4,
        duration: 0.2,
        ease: motion.ease.standard,
        stagger: 0.02,
        clearProps: "opacity,transform",
      });
    };

    const observer = new MutationObserver(update);
    observer.observe(sizer, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-selected"] });
    const resize = new ResizeObserver(() => {
      placed = false;
      update();
    });
    resize.observe(sizer);

    if (gsapReady) {
      entrance();
      update();
    } else {
      void loadGsap().then(() => {
        if (!disposed) update();
      });
    }

    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      gsapReady?.killTweensOf(layer);
      root?.removeAttribute("data-motion-highlight");
    };
  }, []);

  return <span ref={ref} aria-hidden="true" className="motion-command-highlight rounded-md bg-accent" />;
}
