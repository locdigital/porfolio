// Client behaviour for PhotoDetailPage; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";
  import type { ViewerPhoto } from "../../scripts/photo-viewer";

  // Clicking a photo opens it in the full-screen viewer (src/scripts/photo-viewer.ts).
  onPageLoad((signal) => {
    const gallery = document.getElementById("photo-stream-gallery");
    const dataEl = document.getElementById("photo-viewer-data");
    if (!gallery || !dataEl?.textContent) return;

    let photos: ViewerPhoto[] = [];
    try {
      photos = JSON.parse(dataEl.textContent) as ViewerPhoto[];
    } catch {
      return;
    }
    if (photos.length === 0) return;

    let viewerModule: Promise<typeof import("../../scripts/photo-viewer")> | null = null;
    const loadViewer = () => (viewerModule ??= import("../../scripts/photo-viewer"));

    const open = (card: HTMLElement) => {
      const index = Number(card.dataset.order) - 1;
      if (!Number.isInteger(index) || !photos[index]) return;
      void loadViewer().then(({ openPhotoViewer }) => {
        if (signal.aborted) return;
        openPhotoViewer({
          photos,
          index,
          onClose: (lastIndex) => {
            const target = gallery.querySelector<HTMLElement>(`[data-pixel-photo][data-order="${lastIndex + 1}"]`);
            target?.scrollIntoView({ block: "nearest" });
          },
          origin: (i) => gallery.querySelector<HTMLElement>(`[data-pixel-photo][data-order="${i + 1}"]`),
        });
      });
    };

    gallery.querySelectorAll<HTMLElement>("[data-pixel-photo]").forEach((card) => {
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `${card.querySelector("img")?.alt || "Photo"} — open viewer`);
      card.style.cursor = "zoom-in";
    });

    gallery.addEventListener(
      "click",
      (event) => {
        if (event.button !== 0) return;
        const card = (event.target as HTMLElement).closest<HTMLElement>("[data-pixel-photo]");
        if (card && gallery.contains(card)) open(card);
      },
      { signal },
    );
    gallery.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const card = (event.target as HTMLElement).closest<HTMLElement>("[data-pixel-photo]");
        if (!card) return;
        event.preventDefault();
        open(card);
      },
      { signal },
    );
    gallery.addEventListener("pointerenter", () => void loadViewer(), { signal, once: true });
    signal.addEventListener("abort", () => {
      void viewerModule?.then(({ closePhotoViewer }) => closePhotoViewer());
    }, { once: true });
  });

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

