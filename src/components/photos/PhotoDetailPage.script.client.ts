// Client behaviour for PhotoDetailPage; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";

  onPageLoad((signal) => {
    const gallery = document.getElementById("photo-stream-gallery");
    if (!gallery) return;

    const cards = Array.from(gallery.querySelectorAll<HTMLElement>(":scope > [data-pixel-photo]"));
    if (cards.length < 3) return;

    const desktopMq = window.matchMedia("(min-width: 641px)");
    let mode: "linear" | "columns" | null = null;

    const layout = () => {
      if (desktopMq.matches) {
        if (mode === "columns") return;
        mode = "columns";
        const col0 = document.createElement("div");
        const col1 = document.createElement("div");
        col0.className = "photo-stream-col";
        col1.className = "photo-stream-col";
        let h0 = 0;
        let h1 = 0;
        for (const card of cards) {
          const ratio = Number(card.dataset.aspect || 1) || 1;
          if (h0 <= h1) {
            col0.appendChild(card);
            h0 += ratio;
          } else {
            col1.appendChild(card);
            h1 += ratio;
          }
        }
        gallery.replaceChildren(col0, col1);
      } else {
        if (mode === "linear") return;
        mode = "linear";
        const frag = document.createDocumentFragment();
        for (const card of cards) frag.appendChild(card);
        gallery.replaceChildren(frag);
      }
    };

    layout();
    desktopMq.addEventListener("change", layout, { signal });
  });

