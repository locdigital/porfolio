/**
 * Sidebar drawer for the compact layout of a host window that uses the
 * Workspace sidebar markup (#dash-sidebar, #mobile-drawer-toggle, #dash-drawer-close,
 * #dash-drawer-backdrop): Workspace and Tools.
 */
const root = document.documentElement;

export function setupMobileDrawer(signal: AbortSignal) {
  const toggleBtn = document.getElementById("mobile-drawer-toggle");
  const closeBtn = document.getElementById("dash-drawer-close");
  const sidebar = document.getElementById("dash-sidebar");
  const backdrop = document.getElementById("dash-drawer-backdrop");
  const main = document.getElementById("main-content");
  const frame = toggleBtn?.closest<HTMLElement>(".mac-window-container");
  if (!toggleBtn || !sidebar || !frame) return;
  const compactLayout = window.matchMedia("(max-width: 1023px)");
  const isCompact = () => toggleBtn.getClientRects().length > 0;
  const bodyOverflow = document.body.style.overflow;
  const rootOverflow = root.style.overflow;

  const openDrawer = () => {
    if (!isCompact()) return;
    sidebar.inert = false;
    sidebar.classList.add("is-open");
    backdrop?.classList.add("is-open");
    toggleBtn.setAttribute("aria-expanded", "true");
    if (main) main.inert = true;
    if (compactLayout.matches) {
      document.body.style.overflow = "hidden";
      root.style.overflow = "hidden";
    }
    closeBtn?.focus();
  };

  const closeDrawer = (restoreFocus = true) => {
    const wasOpen = sidebar.classList.contains("is-open");
    sidebar.classList.remove("is-open");
    backdrop?.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
    if (main) main.inert = false;
    document.body.style.overflow = bodyOverflow;
    root.style.overflow = rootOverflow;
    if (wasOpen && restoreFocus && isCompact()) toggleBtn.focus();
    sidebar.inert = isCompact();
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = sidebar.classList.contains("is-open");
    if (isOpen) closeDrawer();
    else openDrawer();
  }, { signal });

  closeBtn?.addEventListener("click", () => closeDrawer(), { signal });
  backdrop?.addEventListener("click", () => closeDrawer(), { signal });
  sidebar.addEventListener("click", (event) => {
    if (sidebar.classList.contains("is-open") && event.target instanceof Element && event.target.closest("a[href]")) {
      closeDrawer(false);
    }
  }, { signal });

  compactLayout.addEventListener("change", () => closeDrawer(false), { signal });
  if (typeof ResizeObserver !== "undefined") {
    let compact = isCompact();
    const observer = new ResizeObserver(() => {
      const resized = isCompact();
      if (resized === compact) return;
      compact = resized;
      closeDrawer(false);
    });
    // The toggle can disappear after styles load without the frame resizing.
    observer.observe(toggleBtn);
    observer.observe(frame);
    signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  }
  signal.addEventListener("abort", () => closeDrawer(false), { once: true });
  closeDrawer(false);

  window.addEventListener("keydown", (event) => {
    if (!sidebar.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      closeDrawer();
    }
    if (event.key === "Tab") {
      const focusable = Array.from(
        sidebar.querySelectorAll<HTMLElement>("a[href], button:enabled, input:enabled, summary"),
      ).filter((element) => element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }, { signal });
}
