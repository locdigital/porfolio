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

    // Pack in viewer order, using the original ratios before lazy images load.
    const cells = Array.from(gallery.querySelectorAll<HTMLElement>(".photo-stream-cell"));
    const ratios = cells.map(cell => Number(cell.style.getPropertyValue("--ar")));
    function pack(container: HTMLElement) {
      const style = getComputedStyle(container);
      const count = Number(style.columnCount);
      const gap = parseFloat(style.columnGap);
      if (!count || !container.clientWidth || !Number.isFinite(gap)) return;
      const width = (container.clientWidth - gap * (count - 1)) / count;
      const heights = Array<number>(count).fill(0);
      container.dataset.packed = "";
      cells.forEach((cell, i) => {
        const col = heights.indexOf(Math.min(...heights));
        cell.style.width = width + "px";
        cell.style.left = col * (width + gap) + "px";
        cell.style.top = heights[col] + "px";
        heights[col] += width / ratios[i] + gap;
      });
      container.style.height = Math.max(0, Math.max(...heights) - gap) + "px";
    }
    const layout = () => pack(gallery);
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(gallery);
    window.addEventListener("resize", layout, { signal });
    signal.addEventListener("abort", () => observer.disconnect(), { once: true });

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
