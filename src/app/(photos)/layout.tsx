import "@/styles/photos-window.css";
import PhotosChrome from "@/components/shell/PhotosChrome";
import ClientScripts from "@/components/shell/ClientScripts";
import { getUiCopy } from "@/i18n/ui";

const RESIZE_EDGES = ["w", "e", "s", "sw", "se"] as const;

/** The floating Photos window. It stays mounted while its pages change. */
export default function PhotosLayout({ children }: { children: React.ReactNode }) {
  const copy = getUiCopy();
  return (
    <>
      <div className="mac-window-container photos-window-container">
        <PhotosChrome />
        <main id="main-content" className="photos-standalone-main" tabIndex={-1}>
          {children}
        </main>
        {RESIZE_EDGES.map((edge) => (
          <div
            key={edge}
            className={`desktop-resize-handle desktop-resize-handle--${edge}`}
            data-window-resize={edge}
            aria-hidden="true"
          />
        ))}
      </div>

      <button
        className="workspace-window-restore"
        type="button"
        data-window-action="restore"
        aria-label={copy.openApp(copy.nav.photos)}
        title={copy.openApp(copy.nav.photos)}
        hidden
      >
        <span className="workspace-window-restore-icon" aria-hidden="true" />
        <span>{copy.openApp(copy.nav.photos)}</span>
      </button>
      <ClientScripts app="photos" />
    </>
  );
}
