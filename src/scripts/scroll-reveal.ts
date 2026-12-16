/**
 * Scroll reveal for photo tiles: each tile rises in once when it enters the viewport.
 * Tiles that enter together are staggered top-to-bottom, left-to-right.
 * Styles live in styles/page-transitions.css; <html data-scroll-reveal> opts in.
 */
const SELECTOR = ".mp-cell, .mp-year-card, .mp-month-card";
const STAGGER_S = 0.1;
const MAX_STEPS = 8;

const root = document.documentElement;

function reveal(elements: HTMLElement[]) {
  const ordered = elements
    .map((element) => ({ element, rect: element.getBoundingClientRect() }))
    .sort((a, b) => Math.round(a.rect.top - b.rect.top) || a.rect.left - b.rect.left);
  ordered.forEach(({ element }, index) => {
    element.style.setProperty("--reveal-delay", `${Math.min(index, MAX_STEPS) * STAGGER_S}s`);
    element.dataset.revealed = "in";
    const done = (event: TransitionEvent) => {
      if (event.target !== element || event.propertyName !== "transform") return;
      element.removeEventListener("transitionend", done);
      element.dataset.revealed = "done";
      element.style.removeProperty("--reveal-delay");
    };
    element.addEventListener("transitionend", done);
  });
}

if (root.hasAttribute("data-scroll-reveal")) {
  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target as HTMLElement);
      for (const element of entering) observer.unobserve(element);
      if (entering.length) requestAnimationFrame(() => reveal(entering));
    },
    // Like viewport={{ once: true }}: reveal as soon as any part is on screen.
    { threshold: 0 },
  );
  root.setAttribute("data-scroll-reveal", "ready");

  const track = (scope: ParentNode) => {
    for (const element of scope.querySelectorAll<HTMLElement>(SELECTOR)) {
      if (!element.dataset.revealed) observer.observe(element);
    }
  };

  track(document);
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.matches(SELECTOR) && !node.dataset.revealed) observer.observe(node);
        track(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}

export {};
