import { useEffect, useState } from "react";
import { navigate } from "astro:transitions/client";
import { BookOpen, Gamepad2, Layers, LayoutGrid, Rocket, Settings } from "lucide-react";
import avatar from "../../assets/avatar.webp";
import { getUiCopy } from "../../i18n/ui";

const copy = getUiCopy();

const NAV = [
  { href: "/about", label: copy.nav.about, Icon: LayoutGrid },
  { href: "/work", label: copy.nav.work, Icon: Layers },
  { href: "/services", label: copy.nav.services, Icon: Settings },
  { href: "/writing", label: copy.nav.writing, Icon: BookOpen },
  { href: "/growth", label: copy.nav.growth, Icon: Rocket },
  { href: "/gear", label: copy.nav.gear, Icon: Gamepad2 },
] as const;

const normalize = (path: string) => (path !== "/" ? path.replace(/\/+$/, "") : "/");

function activeHref(pathname: string) {
  const path = normalize(pathname);
  return NAV.find((item) => path === item.href || path.startsWith(`${item.href}/`))?.href ?? null;
}

function currentLabel(pathname: string) {
  const href = activeHref(pathname);
  if (href) return NAV.find((item) => item.href === href)!.label;
  return normalize(pathname) === "/" ? copy.nav.overview : copy.workspaceMeta;
}

/**
 * Pin Mode stand-in for the Workspace window: a compact launcher that mirrors the
 * sidebar. Tapping a page brings the window back to the centre and navigates there.
 * Layout adapts to the widget box via container queries (desktop.styles.css).
 */
export function WorkspaceDesktopWidget({ onOpen }: { onOpen: () => void }) {
  const [pathname, setPathname] = useState(() => (typeof window === "undefined" ? "/" : window.location.pathname));

  useEffect(() => {
    const sync = () => setPathname(window.location.pathname);
    document.addEventListener("astro:page-load", sync);
    window.addEventListener("popstate", sync);
    return () => {
      document.removeEventListener("astro:page-load", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const current = activeHref(pathname);

  const go = (href: string) => {
    onOpen();
    if (normalize(window.location.pathname) !== href) void navigate(href);
  };

  return (
    <div className="dw-ws">
      <div className="dw-ws-head">
        <img className="dw-ws-avatar" src={avatar.src} alt="" width={40} height={40} draggable={false} />
        <div className="dw-ws-id">
          <div className="dw-ws-name">{copy.authorName}</div>
          <div className="dw-ws-meta">
            <span className="dw-ws-dot" aria-hidden="true" />
            {currentLabel(pathname)}
          </div>
        </div>
      </div>

      <nav className="dw-ws-grid" aria-label="Workspace pages">
        {NAV.map(({ href, label, Icon }) => (
          <button
            key={href}
            type="button"
            className="dw-ws-tile"
            data-active={current === href ? "true" : undefined}
            aria-current={current === href ? "page" : undefined}
            onClick={() => go(href)}
            title={label}
          >
            <span className="dw-ws-icon" aria-hidden="true">
              <Icon size={17} strokeWidth={2} />
            </span>
            <span className="dw-ws-label">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
