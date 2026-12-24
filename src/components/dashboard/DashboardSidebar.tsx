"use client";
import { usePathname } from "next/navigation";
import avatar from "../../assets/avatar.webp";
import Heroicon from "../icons/Heroicon";
import type { HeroiconName } from "../icons/heroicons";
import { getUiCopy } from "../../i18n/ui";
interface Props {
  currentPath?: string;
}
import { styleAttr } from "@/lib/jsx-helpers";
import A from "@/components/next/A";

interface NavItem {
  label: string;
  href: string;
  icon: HeroiconName;
  iconSrc?: string;
  exact?: boolean;
  /** Other path prefixes that also mark this item active (e.g. localized routes). */
  alsoActive?: string[];
}

interface NavSection {
  group: string;
  items: NavItem[];
}

export default function DashboardSidebar(props: Props & { children?: React.ReactNode }) {
const pathname = usePathname();
const { currentPath = pathname } = props;

const copy = getUiCopy();

const normalizePath = (path: string) => {
  if (path === "/" || path === "") return "/";
  return path.endsWith("/") ? path.slice(0, -1) : path;
};

const activePath = normalizePath(currentPath);
const homeHref = "/";



const navSections: NavSection[] = [
  {
    group: copy.nav.workspaceGroup,
    items: [
      {
        label: copy.nav.about,
        href: "/about",
        icon: "finger-print",
        iconSrc: "/assets/dock/about-sidebar.webp",
      },
      { label: copy.nav.work, href: "/work", icon: "work-stack" },
      { label: copy.nav.services, href: "/services", icon: "globe-shield" },
    ],
  },
  {
    group: copy.nav.personalGroup,
    items: [
      { label: copy.nav.writing, href: "/writing", icon: "article" },
      { label: copy.nav.gear, href: "/gear", icon: "game-controller" },
    ],
  },
];

const isItemActive = (href: string, exact?: boolean, alsoActive: string[] = []) => {
  if (alsoActive.some((prefix) => activePath === prefix || activePath.startsWith(`${prefix}/`))) return true;
  const normHref = normalizePath(href);
  if (exact || normHref === "/") {
    return activePath === normHref;
  }
  return activePath === normHref || activePath.startsWith(`${normHref}/`);
};

const isCurrentPage = (href: string) => activePath === normalizePath(href);

  return (
    <><div id="dash-drawer-backdrop" className="dash-drawer-backdrop" aria-hidden="true" />


<aside id="dash-sidebar" className="workspace-sidebar" aria-label={copy.navAriaLabel}>
  <div className="workspace-sidebar-inner">

    <div>
      
      <div className="dash-sidebar-header">
        <div style={{"display":"flex","alignItems":"center","justifyContent":"space-between"} as React.CSSProperties}>
          <A href={homeHref} className="dash-user-row" aria-label={copy.homeAriaLabel} aria-current={isCurrentPage(homeHref) ? "page" : undefined}>
            <img src={avatar.src} alt={copy.authorName} className="dash-user-avatar" width="28" height="28" decoding="async" />
            <div>
              <div className="dash-user-name">{copy.authorName}</div>
              <div className="dash-user-meta">{copy.workspaceMeta}</div>
            </div>
          </A>

          
          <button id="dash-drawer-close" className="mobile-menu-btn" aria-label={copy.closeNavMenu}>
            <Heroicon name="x-mark" size={18} />
          </button>
        </div>
      </div>

      
      <nav aria-label={copy.navPagesAriaLabel}>
        {navSections.map((section, __key: number) => (
          <div className="dash-nav-group" key={section.group}>
            <div className="dash-nav-heading">{section.group}</div>
            <ul className="dash-nav-list" aria-label={section.group}>
              {section.items.map((item, __key: number) => {
                const active = isItemActive(item.href, item.exact, item.alsoActive);
                const current = isCurrentPage(item.href);
                return (
                  <li key={item.href}>
                    <A href={item.href} className={`dash-nav-link ${active ? "active" : ""}`} aria-current={current ? "page" : undefined}>
                      <div className="dash-nav-link-left">
                        {item.iconSrc ? (
                          <span className="dash-nav-icon dash-nav-icon--mask" style={styleAttr(`--icon-src: url(${item.iconSrc});`)} aria-hidden="true" />
                        ) : (
                          <Heroicon name={item.icon} size={16} className="dash-nav-icon" />
                        )}
                        <span>{item.label}</span>
                      </div>
                    </A>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  </div>
</aside></>
  );
}
