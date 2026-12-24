"use client";

import { navigate, PAGE_EVENTS } from "../../lib/navigation";
import {
  AppWindow,
  ArrowUpRight,
  Award,
  Briefcase,
  Camera,
  Check,
  Copy,
  Film,
  Home,
  Link2,
  Mail,
  Monitor,
  Music,
  Search,
  Share,
  TrendingUp,
} from "@/components/icons/f7";
import { AboutIcon, ServicesIcon, WritingIcon } from "@/components/icons/f7";
import * as React from "react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import {
  type CommandSearchItem,
  type SearchItemGroup,
  filterCommandItem,
} from "@/lib/command-search";
import { cn } from "@/lib/utils";
import { getHostAppForPath, isStandaloneHostApp } from "@/lib/host-apps";
import { getUiCopy } from "@/i18n/ui";
import { CommandMotion } from "@/components/ui/command-motion";
import { dismissTransientOverlays } from "@/lib/motion/config";
import { NOTIFY_MESSAGES, notify } from "@/lib/notify";
import { sameAs } from "@/lib/seo";

export const COMMAND_SEARCH_OPEN_EVENT = "workspace-command-search:open";
export const COMMAND_SEARCH_TOGGLE_EVENT = "workspace-command-search:toggle";

const CONTACT_EMAIL = "hi@loc.digital";

/** Public profiles already listed in the site's structured data (lib/seo.ts). */
const SOCIAL_LINKS = sameAs.map((href) => {
  const host = new URL(href).hostname.replace(/^www\./, "");
  const name =
    host === "linkedin.com" ? "LinkedIn" : host === "instagram.com" ? "Instagram" : host === "x.com" ? "X" : host === "pexels.com" ? "Pexels" : host;
  return { href, name, handle: new URL(href).pathname.replace(/^\/(in\/)?@?/, "@").replace(/\/$/, "") };
});

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest("[cmdk-root]")) return false; // the palette's own input toggles it
  return target.isContentEditable || target.tagName === "TEXTAREA" || (target.tagName === "INPUT" && !["checkbox", "radio", "range", "button", "submit"].includes((target as HTMLInputElement).type));
}

const GROUP_ORDER: SearchItemGroup[] = [
  "Apps",
  "Navigation",
  "Work",
  "Writing",
  "Growth",
  "Photography",
  "Netflix",
  "Spotify",
];

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return true;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ?? navigator.platform ?? navigator.userAgent;
  return /Mac|iPhone|iPad|iPod/i.test(platform);
}

function closeMobileDrawerIfOpen(): void {
  const sidebar = document.getElementById("dash-sidebar");
  if (!sidebar?.classList.contains("is-open")) return;
  const closeBtn = document.getElementById("dash-drawer-close");
  if (closeBtn instanceof HTMLButtonElement) {
    closeBtn.click();
  }
}

function findVisibleSearchTrigger(): HTMLElement | null {
  const triggers = Array.from(
    document.querySelectorAll<HTMLElement>("[data-command-search-open]"),
  );
  return triggers.find((el) => el.getClientRects().length > 0) ?? null;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below.
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function getItemIcon(item: CommandSearchItem) {
  const iconProps = {
    size: 16,
    strokeWidth: 1.9,
    className: "opacity-60",
    "aria-hidden": true as const,
  };

  if (item.group === "Apps") return <AppWindow {...iconProps} />;
  if (item.group === "Work") return <Briefcase {...iconProps} />;
  if (item.group === "Writing") return <WritingIcon {...iconProps} />;
  if (item.group === "Growth") return <TrendingUp {...iconProps} />;
  if (item.group === "Photography") return <Camera {...iconProps} />;
  if (item.group === "Netflix") return <Film {...iconProps} />;
  if (item.group === "Spotify") return <Music {...iconProps} />;

  switch (item.href) {
    case "/":
      return <Home {...iconProps} />;
    case "/about":
      return <AboutIcon {...iconProps} />;
    case "/work":
      return <Briefcase {...iconProps} />;
    case "/services":
      return <ServicesIcon {...iconProps} />;
    case "/writing":
      return <WritingIcon {...iconProps} />;
    case "/photos":
      return <Camera {...iconProps} />;
    case "/gear":
      return <Monitor {...iconProps} />;
    case "/certificates":
      return <Award {...iconProps} />;
    case "/contact":
      return <Mail {...iconProps} />;
    default:
      return <ArrowUpRight {...iconProps} />;
  }
}

export interface CommandSearchTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shortcutLabel?: string;
}

export const CommandSearchTrigger = React.forwardRef<
  HTMLButtonElement,
  CommandSearchTriggerProps
>(({ className, shortcutLabel = "⌘K", onClick, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    data-command-search-open
    className={cn(
      "inline-flex h-9 w-full items-center justify-between rounded-lg border border-solid border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm shadow-black/5 transition-colors hover:bg-[var(--dash-hover)] focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/20",
      className,
    )}
    onClick={(event) => {
      onClick?.(event);
      if (!event.defaultPrevented) {
        window.dispatchEvent(new CustomEvent(COMMAND_SEARCH_OPEN_EVENT));
      }
    }}
    {...props}
  >
    <span className="flex grow items-center">
      <Search
        className="-ms-1 me-2.5 text-muted-foreground/80"
        size={15}
        strokeWidth={2}
        aria-hidden="true"
      />
      <span className="font-normal text-muted-foreground/80">Search</span>
    </span>
    <kbd
      data-command-key
      className="-me-1 ms-3 inline-flex h-5 max-h-full items-center rounded border border-solid border-border bg-background px-1.5 font-mono text-[0.65rem] font-medium text-muted-foreground/80"
    >
      {shortcutLabel}
    </kbd>
  </button>
));
CommandSearchTrigger.displayName = "CommandSearchTrigger";

export interface CommandSearchProps {
  items: CommandSearchItem[];
  showTrigger?: boolean;
  triggerClassName?: string;
}

export function CommandSearch(props: CommandSearchProps) {
  const isEmbedded =
    typeof window !== "undefined" &&
    (window.self !== window.top ||
      new URLSearchParams(window.location.search).get("embed") === "1");
  if (isEmbedded) return null;
  return <CommandSearchInner {...props} />;
}

function CommandSearchInner({
  items,
  showTrigger = false,
  triggerClassName,
}: CommandSearchProps) {
  const searchCopy = getUiCopy().search;
  const [popoverOpen, setPopoverOpen] = React.useState(false);
  const [spotlightOpen, setSpotlightOpen] = React.useState(false);
  const [spotlightShowDefaultList, setSpotlightShowDefaultList] = React.useState(false);
  const [popoverSearch, setPopoverSearch] = React.useState("");
  const [spotlightSearch, setSpotlightSearch] = React.useState("");
  const [shortcutLabel, setShortcutLabel] = React.useState("⌘K");
  const [copiedAction, setCopiedAction] = React.useState<"email" | "link" | null>(
    null,
  );

  const anchorRef = React.useRef<HTMLElement | null>(null);
  const popoverInputRef = React.useRef<HTMLInputElement>(null);
  const copiedTimerRef = React.useRef<number | null>(null);

  const groupedItems = React.useMemo(() => {
    const map = new Map<SearchItemGroup, CommandSearchItem[]>();
    for (const group of GROUP_ORDER) {
      map.set(group, []);
    }
    for (const item of items) {
      const list = map.get(item.group);
      if (list) list.push(item);
    }
    return GROUP_ORDER.map((group) => ({
      group,
      items: map.get(group) ?? [],
    })).filter(({ items: list }) => list.length > 0);
  }, [items]);

  const closeAll = React.useCallback(() => {
    setPopoverOpen(false);
    setSpotlightOpen(false);
    setSpotlightShowDefaultList(false);
    setPopoverSearch("");
    setSpotlightSearch("");
    setCopiedAction(null);
  }, []);

  const togglePopoverFromTrigger = React.useCallback((trigger: HTMLElement | null) => {
    closeMobileDrawerIfOpen();

    // On mobile viewports, open the top-anchored Spotlight dialog with default suggestions
    // so the virtual keyboard never clips an anchored popover.
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches) {
      setPopoverOpen(false);
      setPopoverSearch("");
      setSpotlightShowDefaultList(true);
      setSpotlightOpen((prev) => {
        if (prev) {
          setSpotlightSearch("");
          setCopiedAction(null);
        }
        return !prev;
      });
      return;
    }

    setSpotlightOpen(false);
    setSpotlightShowDefaultList(false);
    setSpotlightSearch("");

    const resolvedTrigger = trigger ?? findVisibleSearchTrigger();
    if (!resolvedTrigger) {
      setSpotlightShowDefaultList(true);
      setSpotlightOpen(true);
      return;
    }

    const isSameAnchor = anchorRef.current === resolvedTrigger;
    anchorRef.current = resolvedTrigger;
    setPopoverOpen((prev) => {
      const next = isSameAnchor ? !prev : true;
      if (!next) {
        setPopoverSearch("");
        setCopiedAction(null);
      }
      return next;
    });
  }, []);

  const handlePopoverOpenChange = React.useCallback((nextOpen: boolean) => {
    setPopoverOpen(nextOpen);
    if (!nextOpen) {
      setPopoverSearch("");
      setCopiedAction(null);
    }
  }, []);

  const handleSpotlightOpenChange = React.useCallback((nextOpen: boolean) => {
    setSpotlightOpen(nextOpen);
    if (!nextOpen) {
      setSpotlightShowDefaultList(false);
      setSpotlightSearch("");
      setCopiedAction(null);
    }
  }, []);

  React.useEffect(() => {
    if (popoverOpen || spotlightOpen) dismissTransientOverlays();
  }, [popoverOpen, spotlightOpen]);

  const [canShare, setCanShare] = React.useState(false);
  React.useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  React.useEffect(() => {
    document
      .querySelectorAll<HTMLElement>("[data-command-search-open]")
      .forEach((trigger) => {
        const expanded = popoverOpen && trigger === anchorRef.current;
        trigger.setAttribute("aria-expanded", String(expanded));
      });
  }, [popoverOpen]);

  React.useEffect(() => {
    const label = isApplePlatform() ? "⌘K" : "Ctrl K";
    setShortcutLabel(label);

    const syncShortcutHints = () => {
      document.querySelectorAll<HTMLElement>("[data-command-key]").forEach((el) => {
        el.textContent = label;
      });
    };

    syncShortcutHints();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.repeat) return;
      const isK = event.code === "KeyK" || event.key.toLowerCase() === "k";
      if (isK && (event.metaKey || event.ctrlKey) && !event.altKey && !isEditableTarget(event.target)) {
        event.preventDefault();
        event.stopPropagation();
        if (window.self !== window.top) {
          try {
            window.top?.focus();
            window.top?.dispatchEvent(new CustomEvent(COMMAND_SEARCH_TOGGLE_EVENT));
            return;
          } catch {
            // Fall back to local dialog if parent frame is inaccessible.
          }
        }
        setPopoverOpen(false);
        setPopoverSearch("");
        setSpotlightOpen((prev) => {
          if (!prev) closeMobileDrawerIfOpen();
          else setSpotlightSearch("");
          return !prev;
        });
      }
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest<HTMLElement>("[data-command-search-open]");
      if (!trigger) return;
      event.preventDefault();
      togglePopoverFromTrigger(trigger);
    };

    const handleOpenEvent = () => togglePopoverFromTrigger(null);
    const handleToggleEvent = () => {
      setPopoverOpen(false);
      setPopoverSearch("");
      setSpotlightOpen((prev) => {
        if (!prev) closeMobileDrawerIfOpen();
        else setSpotlightSearch("");
        return !prev;
      });
    };
    const handleBeforeSwap = () => closeAll();

    window.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("click", handleDocumentClick);
    window.addEventListener(COMMAND_SEARCH_OPEN_EVENT, handleOpenEvent);
    window.addEventListener(COMMAND_SEARCH_TOGGLE_EVENT, handleToggleEvent);
    document.addEventListener(PAGE_EVENTS.beforeSwap, handleBeforeSwap);
    document.addEventListener(PAGE_EVENTS.pageLoad, syncShortcutHints);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("click", handleDocumentClick);
      window.removeEventListener(COMMAND_SEARCH_OPEN_EVENT, handleOpenEvent);
      window.removeEventListener(COMMAND_SEARCH_TOGGLE_EVENT, handleToggleEvent);
      document.removeEventListener(PAGE_EVENTS.beforeSwap, handleBeforeSwap);
      document.removeEventListener(PAGE_EVENTS.pageLoad, syncShortcutHints);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, [closeAll, togglePopoverFromTrigger]);

  const handleSelectHref = React.useCallback(
    (href: string) => {
      closeAll();

      const currentPath =
        window.location.pathname.length > 1 && window.location.pathname.endsWith("/")
          ? window.location.pathname.slice(0, -1)
          : window.location.pathname;
      const targetPath =
        href.length > 1 && href.endsWith("/") ? href.slice(0, -1) : href;

      if (currentPath === targetPath) {
        document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Photos and Tools live in their own host windows: load them as a full page.
      if (isStandaloneHostApp(getHostAppForPath(targetPath))) {
        window.location.assign(href);
        return;
      }

      // Allow Radix overlay/popover to clean up before the page content is replaced.
      window.requestAnimationFrame(() => {
        try {
          void navigate(href);
        } catch {
          window.location.assign(href);
        }
      });
    },
    [closeAll],
  );

  const handleSelectItem = React.useCallback(
    (item: CommandSearchItem) => {
      if (item.appId === "photos") {
        closeAll();
        window.location.assign(item.href);
        return;
      }
      if (item.appId) {
        closeAll();
        window.requestAnimationFrame(() => {
          window.dispatchEvent(
            new CustomEvent("desktop:open-app", { detail: { id: item.appId } }),
          );
        });
        return;
      }
      handleSelectHref(item.href);
    },
    [closeAll, handleSelectHref],
  );

  const handleCopyAction = React.useCallback(
    async (kind: "email" | "link", value: string) => {
      const ok = await copyText(value);
      if (!ok) {
        // Stay open so the visitor can try again; the island explains what happened.
        notify({ type: "error", message: kind === "email" ? NOTIFY_MESSAGES.emailCopyFailed : NOTIFY_MESSAGES.linkCopyFailed });
        return;
      }
      closeAll();
      notify({ type: "success", message: kind === "email" ? NOTIFY_MESSAGES.emailCopied : NOTIFY_MESSAGES.linkCopied });
    },
    [closeAll],
  );

  const handleShare = React.useCallback(async () => {
    try {
      // Called straight from the selection so the browser sees a user gesture.
      const sharing = navigator.share({ title: document.title, url: window.location.href });
      closeAll();
      await sharing;
      notify({ type: "success", message: NOTIFY_MESSAGES.shared });
    } catch (error) {
      closeAll();
      // Dismissing the share sheet is not an error.
      if (error instanceof DOMException && error.name === "AbortError") return;
      notify({ type: "error", message: NOTIFY_MESSAGES.generic });
    }
  }, [closeAll]);

  const handleOpenExternal = React.useCallback(
    (href: string) => {
      closeAll();
      window.open(href, "_blank", "noopener,noreferrer");
    },
    [closeAll],
  );

  // While searching, actions come first: they are short, exact commands ("mail" → Copy
  // email). cmdk 1.1 cannot re-sort groups itself (it looks them up by an id it never sets).
  const renderResults = (query: string) => {
    const actionsFirst = query.trim().length > 0;
    const actionGroups = (
      <>
            <CommandGroup heading={searchCopy.quickActionsHeading} value="actions">
              <CommandItem
                value={`${searchCopy.copyEmail} :: action:copy-email`}
                keywords={["email", "mail", "contact", "lien he", "thu dien tu", CONTACT_EMAIL, "clipboard"]}
                onSelect={() => void handleCopyAction("email", CONTACT_EMAIL)}
              >
                {copiedAction === "email" ? (
                  <Check
                    size={16}
                    strokeWidth={2}
                    className="text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Copy
                    size={16}
                    strokeWidth={1.9}
                    className="opacity-60"
                    aria-hidden="true"
                  />
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium text-[length:var(--text-body-sm)] text-foreground">
                    {copiedAction === "email"
                      ? searchCopy.copiedEmail
                      : searchCopy.copyEmail}
                  </span>
                  <span className="truncate text-[length:var(--text-body-sm)] text-muted-foreground">
                    {CONTACT_EMAIL}
                  </span>
                </div>
                <CommandShortcut>{searchCopy.copyShortcut}</CommandShortcut>
              </CommandItem>
    
              <CommandItem
                value={`${searchCopy.copyLink} :: action:copy-link`}
                keywords={["url", "share", "link", "chia se", "duong dan", "clipboard"]}
                onSelect={() => void handleCopyAction("link", window.location.href)}
              >
                {copiedAction === "link" ? (
                  <Check
                    size={16}
                    strokeWidth={2}
                    className="text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Link2
                    size={16}
                    strokeWidth={1.9}
                    className="opacity-60"
                    aria-hidden="true"
                  />
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium text-[length:var(--text-body-sm)] text-foreground">
                    {copiedAction === "link"
                      ? searchCopy.copiedLink
                      : searchCopy.copyLink}
                  </span>
                  <span className="truncate text-[length:var(--text-body-sm)] text-muted-foreground">
                    {searchCopy.sharePageUrl}
                  </span>
                </div>
                <CommandShortcut>URL</CommandShortcut>
              </CommandItem>
    
              {canShare && (
                <CommandItem
                  value="Share this page :: action:share"
                  keywords={["share", "send", "chia se", "gui", "url", "link"]}
                  onSelect={() => void handleShare()}
                >
                  <Share size={16} strokeWidth={1.9} className="opacity-60" aria-hidden="true" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium text-[length:var(--text-body-sm)] text-foreground">Share this page</span>
                    <span className="truncate text-[length:var(--text-body-sm)] text-muted-foreground">{searchCopy.sharePageUrl}</span>
                  </div>
                </CommandItem>
              )}
            </CommandGroup>
    
            <CommandSeparator />
            <CommandGroup heading="Social" value="social">
              {SOCIAL_LINKS.map((link) => (
                <CommandItem
                  key={link.href}
                  value={`Open ${link.name} :: social:${link.href}`}
                  keywords={["social", "profile", "contact", "follow", link.name.toLowerCase(), link.handle]}
                  onSelect={() => handleOpenExternal(link.href)}
                >
                  <ArrowUpRight size={16} strokeWidth={1.9} className="opacity-60" aria-hidden="true" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium text-[length:var(--text-body-sm)] text-foreground">Open {link.name}</span>
                    <span className="truncate text-[length:var(--text-body-sm)] text-muted-foreground">{link.handle}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
      </>
    );
    return (
      <>
        <CommandList>
          <CommandMotion />
          <CommandEmpty>{searchCopy.empty}</CommandEmpty>
  
        {actionsFirst && actionGroups}
        {actionsFirst && <CommandSeparator />}
          {groupedItems.map((section, sectionIndex) => (
            <React.Fragment key={section.group}>
              {sectionIndex > 0 && <CommandSeparator />}
              <CommandGroup heading={searchCopy.groups[section.group] ?? section.group}>
                {section.items.map((item) => {
                  const keywords = [
                    item.description,
                    item.group,
                    searchCopy.groups[item.group] ?? "",
                    item.href,
                    ...(item.keywords ? item.keywords.split(/\s+/).filter(Boolean) : []),
                  ];
                  return (
                    <CommandItem
                      key={`${item.group}:${item.href}:${item.title}`}
                      value={`${item.title} :: ${item.group}:${item.href}`}
                      keywords={keywords}
                      onSelect={() => handleSelectItem(item)}
                    >
                      {getItemIcon(item)}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-medium text-[length:var(--text-body-sm)] text-foreground">
                          {item.title}
                        </span>
                        {item.description && (
                          <span className="truncate text-[length:var(--text-body-sm)] text-muted-foreground">
                            {item.description}
                          </span>
                        )}
                      </div>
                      <ArrowUpRight
                        size={14}
                        strokeWidth={1.8}
                        className="ms-auto shrink-0 text-muted-foreground/60"
                        aria-hidden="true"
                      />
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </React.Fragment>
          ))}
        {!actionsFirst && <CommandSeparator />}
        {!actionsFirst && actionGroups}
      </CommandList>

      </>
    );
  };

  const hasSpotlightQuery = spotlightShowDefaultList || spotlightSearch.trim().length > 0;

  return (
    <>
      {showTrigger && (
        <CommandSearchTrigger
          className={triggerClassName}
          shortcutLabel={shortcutLabel}
          onClick={(event) => {
            event.preventDefault();
            togglePopoverFromTrigger(event.currentTarget);
          }}
        />
      )}

      {/* Button-click mode: anchored top-right Popover with suggestions shown normally */}
      <Popover open={popoverOpen} onOpenChange={handlePopoverOpenChange}>
        <PopoverAnchor virtualRef={anchorRef} />
        <PopoverContent
          align="end"
          side="bottom"
          sideOffset={8}
          collisionPadding={12}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            popoverInputRef.current?.focus();
          }}
          onInteractOutside={(event) => {
            const target = event.target;
            if (target instanceof Element && target.closest("[data-command-search-open]")) {
              event.preventDefault();
            }
          }}
          className="w-[min(calc(100vw-1.5rem),24rem)] overflow-hidden border-input p-0 shadow-xl shadow-black/10"
        >
          <Command
            filter={filterCommandItem}
            loop
            className="command-search-results [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]]:px-2 [&_[cmdk-item]]:px-3 [&_[cmdk-item]]:py-2"
          >
            <CommandInput
              ref={popoverInputRef}
              className="text-[length:var(--text-body-sm)]"
              value={popoverSearch}
              onValueChange={setPopoverSearch}
              placeholder={searchCopy.placeholder}
            />
            {renderResults(popoverSearch)}
          </Command>
        </PopoverContent>
      </Popover>

      {/* Ctrl/Cmd + K mode: centered Spotlight modal without default suggestions until typing */}
      <CommandDialog
        open={spotlightOpen}
        onOpenChange={handleSpotlightOpenChange}
        title={searchCopy.dialogTitle}
        description={searchCopy.dialogDescription}
        commandProps={{
          filter: filterCommandItem,
          loop: true,
          className: "command-search-results",
        }}
      >
        <CommandInput
          className="text-[length:var(--text-body-sm)]"
          value={spotlightSearch}
          onValueChange={setSpotlightSearch}
          placeholder={searchCopy.placeholder}
          wrapperClassName={!hasSpotlightQuery ? "border-b-0" : undefined}
        />
        {hasSpotlightQuery &&
          renderResults(spotlightSearch)}
      </CommandDialog>
    </>
  );
}

export { CommandSearch as Component };
export default CommandSearch;
