import "@/styles/workspace-window.css";
import MacTitlebar from "@/components/dashboard/MacTitlebar";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import CommandSearch from "@/components/dashboard/CommandSearch";
import Heroicon from "@/components/icons/Heroicon";
import ClientScripts from "@/components/shell/ClientScripts";
import { getUiCopy } from "@/i18n/ui";

const RESIZE_EDGES = ["w", "e", "s", "sw", "se"] as const;

/** The floating Workspace window. It stays mounted while its pages change. */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const copy = getUiCopy();
  const appLabel = "workspace";
  return (
    <>
      <div className="mac-window-container">
        <MacTitlebar title={copy.workspaceTitle} appLabel={appLabel} />

        {/* Mobile sticky top bar (< 1024px) */}
        <header className="mobile-topbar" aria-label={copy.navAriaLabel}>
          <div className="mobile-topbar-left">
            <button
              id="mobile-drawer-toggle"
              className="mobile-menu-btn"
              type="button"
              aria-label={copy.openNavMenu}
              aria-controls="dash-sidebar"
              aria-expanded="false"
            >
              <Heroicon name="bars-3" size={20} />
            </button>
          </div>
        </header>

        <div className="workspace-body">
          <DashboardSidebar />
          <main id="main-content" className="workspace-main" tabIndex={-1} data-workspace-scroll="">
            {children}
          </main>
        </div>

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
        aria-label={copy.openApp(appLabel)}
        title={copy.openApp(appLabel)}
        hidden
      >
        <span className="workspace-window-restore-icon" aria-hidden="true" />
        <span>{copy.openApp(appLabel)}</span>
      </button>

      <CommandSearch />
      <ClientScripts app="workspace" />
    </>
  );
}
