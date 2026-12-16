// Client behaviour for ServicesPage; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";

  /** Prev/next buttons for a horizontal snap scroller (one card per click). */
  function wireCarousel(
    scroller: HTMLElement | null,
    previous: HTMLButtonElement | null,
    next: HTMLButtonElement | null,
    cardSelector: string,
    signal: AbortSignal,
  ) {
    if (!scroller || !previous || !next) return;

    const getScrollStep = () => {
      const card = scroller.querySelector<HTMLElement>(cardSelector);
      const gap = Number.parseFloat(getComputedStyle(scroller).columnGap || "0");
      return (card?.getBoundingClientRect().width ?? scroller.clientWidth * 0.85) + gap;
    };

    const updateNavigation = () => {
      const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
      previous.disabled = scroller.scrollLeft <= 2;
      next.disabled = scroller.scrollLeft >= maxScrollLeft - 2;
    };

    previous.addEventListener("click", () => {
      scroller.scrollBy({ left: -getScrollStep(), behavior: "smooth" });
    }, { signal });

    next.addEventListener("click", () => {
      scroller.scrollBy({ left: getScrollStep(), behavior: "smooth" });
    }, { signal });

    scroller.addEventListener("scroll", updateNavigation, { passive: true, signal });
    window.addEventListener("resize", updateNavigation, { passive: true, signal });
    updateNavigation();
    return updateNavigation;
  }

  /**
   * Let a scroller run edge to edge of the workspace pane: measure the gap between
   * its section and the pane's inner edges (padding + centring + scrollbar gutter
   * differ per breakpoint) and expose it as --bleed-left / --bleed-right.
   */
  function syncBleed(scroller: HTMLElement, onChange: (() => void) | undefined, signal: AbortSignal) {
    const pane = scroller.closest<HTMLElement>(".workspace-main");
    const section = scroller.parentElement;
    if (!pane || !section) return;

    const measure = () => {
      const paneRect = pane.getBoundingClientRect();
      const paneLeft = paneRect.left + pane.clientLeft;
      const paneRight = paneLeft + pane.clientWidth; // excludes the scrollbar gutter
      const sectionRect = section.getBoundingClientRect();
      scroller.style.setProperty("--bleed-left", `${Math.max(0, sectionRect.left - paneLeft)}px`);
      scroller.style.setProperty("--bleed-right", `${Math.max(0, paneRight - sectionRect.right)}px`);
      onChange?.();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    observer.observe(section);
    signal.addEventListener("abort", () => observer.disconnect(), { once: true });
    measure();
  }

  onPageLoad((signal) => {
    wireCarousel(
      document.querySelector<HTMLElement>("[data-capabilities-scroller]"),
      document.querySelector<HTMLButtonElement>("[data-capabilities-previous]"),
      document.querySelector<HTMLButtonElement>("[data-capabilities-next]"),
      ".service-capability-card",
      signal,
    );

    const pricing = document.querySelector<HTMLElement>("[data-pricing-scroller]");
    const updatePricingNav = wireCarousel(
      pricing,
      document.querySelector<HTMLButtonElement>("[data-pricing-previous]"),
      document.querySelector<HTMLButtonElement>("[data-pricing-next]"),
      ".pricing-card",
      signal,
    );
    if (pricing) syncBleed(pricing, updatePricingNav, signal);
  });

