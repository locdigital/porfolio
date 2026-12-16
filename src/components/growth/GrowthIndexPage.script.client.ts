// Client behaviour for GrowthIndexPage; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";

  onPageLoad((signal) => {
    const track = document.getElementById("growth-clusters-track");
    const prevBtn = document.getElementById("growth-carousel-prev") as HTMLButtonElement | null;
    const nextBtn = document.getElementById("growth-carousel-next") as HTMLButtonElement | null;
    if (!track || !prevBtn || !nextBtn) return;

    const getStep = () => {
      const card = track.querySelector<HTMLElement>(".growth-cluster-card");
      if (!card) return 340;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "16") || 16;
      return card.getBoundingClientRect().width + gap;
    };

    const syncButtons = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      prevBtn.disabled = track.scrollLeft <= 2;
      nextBtn.disabled = maxScroll <= 2 || track.scrollLeft >= maxScroll - 2;
    };

    prevBtn.addEventListener(
      "click",
      () => {
        track.scrollBy({ left: -getStep(), behavior: "smooth" });
      },
      { signal },
    );

    nextBtn.addEventListener(
      "click",
      () => {
        track.scrollBy({ left: getStep(), behavior: "smooth" });
      },
      { signal },
    );

    track.addEventListener("scroll", syncButtons, { passive: true, signal });
    window.addEventListener("resize", syncButtons, { passive: true, signal });

    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragged = false;

    track.addEventListener(
      "mousedown",
      (e) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        isDown = true;
        dragged = false;
        startX = e.pageX - track.offsetLeft;
        startScrollLeft = track.scrollLeft;
        track.classList.add("is-dragging");
      },
      { signal },
    );

    window.addEventListener(
      "mousemove",
      (e) => {
        if (!isDown) return;
        const x = e.pageX - track.offsetLeft;
        const walk = x - startX;
        if (Math.abs(walk) > 4) dragged = true;
        track.scrollLeft = startScrollLeft - walk;
      },
      { signal },
    );

    window.addEventListener(
      "mouseup",
      () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove("is-dragging");
      },
      { signal },
    );

    track.addEventListener(
      "click",
      (e) => {
        if (dragged) {
          e.preventDefault();
          dragged = false;
        }
      },
      { capture: true, signal },
    );

    syncButtons();
  });

