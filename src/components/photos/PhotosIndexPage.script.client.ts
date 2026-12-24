// Client behaviour for PhotosIndexPage; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";
  import type { MapDestination, MapMode, PhotosMapController } from "../../scripts/photos-map";
  import { PHOTO_REGION_ALIASES as REGION_ALIASES } from "@/constants/regions";
  import { getPhotosLibraryHash, parsePhotosLibraryHash } from "../../lib/app-routes";
  import type { ViewerPhoto } from "../../scripts/photo-viewer";
  import { flipLayout } from "../../scripts/motion/layout-flip";
  import { loadFlip, motionFeatures } from "../../lib/motion/config";

  interface CompactPhoto {
    h: string;
    s: string;
    r: string;
    a: string;
    f: 0 | 1;
    y: string;
    d: string;
    dy: string;
    ts: number;
    ms: number;
    p: string;
    ss: string;
    w: number;
    ht: number;
    al: string;
    q: string;
    /** Viewer fields: full image, its size, title, location, capture time, file and EXIF. */
    fs?: string;
    fw?: number;
    fh?: number;
    t?: string;
    l?: string;
    c?: string;
    tz?: string;
    fn?: string;
    fx?: string;
    cm?: string;
    ln?: string;
    fl?: string;
    ap?: string;
    sh?: string;
    is?: string | number;
  }

  const toViewerPhoto = (photo: CompactPhoto): ViewerPhoto => ({
    src: photo.fs || photo.p,
    thumb: photo.p,
    alt: photo.al,
    w: photo.fw || photo.w,
    h: photo.fh || photo.ht,
    title: photo.t,
    location: photo.l || photo.a,
    album: photo.a,
    href: photo.h,
    capturedAt: photo.c,
    timeZone: photo.tz,
    fileName: photo.fn,
    format: photo.fx,
    camera: photo.cm,
    lens: photo.ln,
    focalLength: photo.fl,
    aperture: photo.ap,
    shutterSpeed: photo.sh,
    iso: photo.is,
  });

  interface PhotosScriptI18n {
    basePath: string;
    allItems: string;
    allPhotos: string;
    years: string;
    months: string;
    map: string;
    featured: string;
    albums: string;
    loadingMap: string;
    emptyMap: string;
    initMapError: string;
    destinationsUnit: string;
    allYearsBack: string;
    allMonthsBack: string;
    openYearPrefix: string;
    photosUnit: string;
    itemsSuffix: string;
    archiveFallback: string;
    regionLabels: Record<string, string>;
  }

  // The full grid list lives in /api/photos-index.json (see PhotosIndexPage): the first
  // photos are already in the HTML, so the page is usable while the rest loads.
  async function loadPhotos(url: string | undefined, signal: AbortSignal): Promise<CompactPhoto[]> {
    if (!url) return [];
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) return [];
      const data: unknown = await response.json();
      return Array.isArray(data) ? (data as CompactPhoto[]) : [];
    } catch {
      return [];
    }
  }

  onPageLoad((signal) => {
    const app = document.getElementById("mp-app");
    if (!app) return;
    void loadPhotos(app.dataset.photosSrc, signal).then((allPhotos) => {
      if (!signal.aborted && app.isConnected) setupPhotosApp(app, allPhotos, signal);
    });
  });

  function setupPhotosApp(app: HTMLElement, allPhotos: CompactPhoto[], signal: AbortSignal) {
    if (motionFeatures.photoTransitions) void loadFlip();

    let i18n: PhotosScriptI18n = {
      basePath: "/photos",
      allItems: "All Photos",
      allPhotos: "All Photos",
      years: "Years",
      months: "Months",
      map: "Map",
      featured: "Featured",
      albums: "Albums",
      loadingMap: "Loading map…",
      emptyMap: "No photo locations are available yet.",
      initMapError: "The interactive map could not be initialized. Try again.",
      destinationsUnit: "Destinations",
      allYearsBack: "← All Years",
      allMonthsBack: "← All Months",
      openYearPrefix: "Open",
      photosUnit: "photos",
      itemsSuffix: "Items · Leica Q3, Nikon Zf & iPhone",
      archiveFallback: "Archive",
      regionLabels: {},
    };
    try {
      if (app.dataset.photosI18n) {
        i18n = { ...i18n, ...(JSON.parse(app.dataset.photosI18n) as Partial<PhotosScriptI18n>) };
      }
    } catch {}

    let mapDestinations: MapDestination[] = [];
    try {
      const mapEl = document.getElementById("mp-map-data");
      if (mapEl?.textContent) {
        mapDestinations = JSON.parse(mapEl.textContent) as MapDestination[];
      }
    } catch {}

    const grid = document.getElementById("mp-grid");
    const gridSentinel = document.getElementById("mp-grid-sentinel");
    const gridView = document.getElementById("mp-grid-view");
    const yearsView = document.getElementById("mp-years-view");
    const monthsView = document.getElementById("mp-months-view");
    const monthsSentinel = document.getElementById("mp-months-sentinel");
    const albumsView = document.getElementById("mp-albums-view");
    const mapView = document.getElementById("mp-map-view");
    const mapStatus = document.getElementById("mp-map-status");
    const mapStatusCopy = mapStatus?.querySelector<HTMLElement>("[data-map-status-copy]");
    const mapRetry = mapStatus?.querySelector<HTMLButtonElement>("[data-map-retry]");
    const canvasHead = document.querySelector<HTMLElement>(".mp-canvas-head");
    const footerEl = document.querySelector<HTMLElement>(".mp-footer");
    const segLibrary = document.getElementById("mp-seg-library");
    const timeBar = document.getElementById("mp-time-bar");
    const emptyEl = document.getElementById("mp-empty");
    const headingEl = document.getElementById("mp-heading");
    const subheadingEl = document.getElementById("mp-subheading");
    const filterWrap = document.getElementById("mp-filter-wrap");
    const filterTrigger = document.getElementById("mp-filter-trigger");
    const filterMenu = document.getElementById("mp-filter-menu");
    const filterLabel = document.getElementById("mp-filter-label");
    const filterMenuItems = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-filter-val]"));
    const searchInput = document.getElementById("mp-search-input") as HTMLInputElement | null;
    const zoomSlider = document.getElementById("mp-zoom-slider") as HTMLInputElement | null;
    const zoomOutBtn = document.getElementById("mp-zoom-out");
    const zoomInBtn = document.getElementById("mp-zoom-in");
    const sidebarToggle = document.getElementById("mp-sidebar-toggle");
    const sidebarBackdrop = document.getElementById("mp-sidebar-backdrop");
    const infoToggle = document.getElementById("mp-info-toggle");
    const resetBtn = document.getElementById("mp-reset-btn");
    const mobileSidebarMq = window.matchMedia("(max-width: 820px)");
    const phoneMq = window.matchMedia("(max-width: 640px)");

    const scrollToTop = () => {
      window.scrollTo({ top: 0, behavior: "instant" });
    };

    const closeMobileSidebar = () => {
      app.classList.remove("mobile-sidebar-open");
      if (sidebarBackdrop) sidebarBackdrop.hidden = true;
      document.body.style.overflow = "";
      if (mobileSidebarMq.matches) {
        sidebarToggle?.setAttribute("aria-pressed", "false");
      }
    };
    signal.addEventListener("abort", () => {
      document.body.style.overflow = "";
    }, { once: true });

    const segButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("#mp-seg-library .mp-seg-btn"));
    const navButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".mp-nav-item"));
    const folderItems = Array.from(document.querySelectorAll<HTMLElement>(".glass-folder-item"));

    let activeNav = "library";
    let activeFilter = "all";
    let activeQuery = "";
    let activeSeg: "all" | "years" | "months" = "all";
    let activeTimeValue = "all";
    let activeMapMode: MapMode = "map";
    let mapController: PhotosMapController | null = null;
    let desktopCols = 4;

    const getEffectiveCols = () => {
      if (phoneMq.matches) return 2;
      if (mobileSidebarMq.matches) return 3;
      return desktopCols;
    };

    const getBatchSize = () => (phoneMq.matches ? 30 : 48);

    const normalizeText = (value: string) =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[đĐ]/g, "d")
        .toLowerCase()
        .replace(/[-_/]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const compileQuery = (rawQuery: string) => {
      const normQ = normalizeText(rawQuery);
      if (!normQ) return null;
      const tokens = normQ.split(" ").filter(Boolean);
      const aliasTarget = REGION_ALIASES[normQ] ? normalizeText(REGION_ALIASES[normQ]) : "";
      const compactAlias = aliasTarget ? aliasTarget.replace(/\s+/g, "") : "";
      return { tokens, aliasTarget, compactAlias };
    };

    const matchesCompiledQuery = (
      normHaystack: string,
      compactHaystack: string,
      compiled: ReturnType<typeof compileQuery>,
    ) => {
      if (!compiled) return true;
      if (compiled.tokens.every((token) => normHaystack.includes(token) || compactHaystack.includes(token))) {
        return true;
      }
      if (compiled.aliasTarget) {
        return normHaystack.includes(compiled.aliasTarget) || compactHaystack.includes(compiled.compactAlias);
      }
      return false;
    };

    const indexedPhotos = allPhotos.map((item) => ({
      ...item,
      compactSearch: item.q.replace(/\s+/g, ""),
    }));

    const indexedFolders = folderItems.map((el) => {
      const normSearch = el.dataset.search || "";
      return {
        el,
        region: el.dataset.region || "",
        normSearch,
        compactSearch: normSearch.replace(/\s+/g, ""),
      };
    });

    const indexedMapDestinations = mapDestinations.map((d) => {
      const normSearch = normalizeText(d.search);
      return {
        slug: d.slug,
        normSearch,
        compactSearch: normSearch.replace(/\s+/g, ""),
      };
    });

    // ── Progressive Zero-Reflow Masonry Engine ───────────────────────────────
    let masonryItems: typeof indexedPhotos = [];
    let masonryCursor = 0;
    let masonryColEls: HTMLDivElement[] = [];
    let masonryColHeights: number[] = [];
    let masonryActiveCols = 0;

    const createCellNode = (photo: CompactPhoto, eager: boolean, index: number) => {
      const a = document.createElement("a");
      a.href = photo.h;
      a.className = "mp-cell";
      a.dataset.pvIndex = String(index);
      a.dataset.flipId = photo.h;

      const media = document.createElement("div");
      media.className = "mp-cell-media";
      media.style.aspectRatio = `${photo.w} / ${photo.ht}`;

      const img = document.createElement("img");
      img.src = photo.p;
      if (photo.ss) img.srcset = photo.ss;
      img.sizes = phoneMq.matches ? "48vw" : mobileSidebarMq.matches ? "32vw" : `${Math.ceil(100 / Math.max(3, desktopCols))}vw`;
      img.alt = photo.al;
      img.width = photo.w;
      img.height = photo.ht;
      img.loading = eager ? "eager" : "lazy";
      img.decoding = "async";
      media.appendChild(img);

      const info = document.createElement("div");
      info.className = "mp-cell-info";
      const label = document.createElement("span");
      label.textContent = photo.a;
      info.appendChild(label);

      a.append(media, info);
      return a;
    };

    const appendMasonryBatch = (count: number) => {
      if (!grid || masonryCursor >= masonryItems.length || masonryColEls.length === 0) {
        if (gridSentinel) gridSentinel.hidden = true;
        return;
      }
      const end = Math.min(masonryItems.length, masonryCursor + count);
      const frags = masonryColEls.map(() => document.createDocumentFragment());

      for (let i = masonryCursor; i < end; i++) {
        const photo = masonryItems[i];
        let shortest = 0;
        for (let c = 1; c < masonryColHeights.length; c++) {
          if (masonryColHeights[c] < masonryColHeights[shortest]) shortest = c;
        }
        frags[shortest].appendChild(createCellNode(photo, i < 12, i));
        masonryColHeights[shortest] += photo.ht / Math.max(1, photo.w);
      }

      for (let c = 0; c < masonryColEls.length; c++) {
        if (frags[c].childNodes.length > 0) {
          masonryColEls[c].appendChild(frags[c]);
        }
      }
      masonryCursor = end;
      if (gridSentinel) gridSentinel.hidden = masonryCursor >= masonryItems.length;
    };

    const resetMasonry = (items: typeof indexedPhotos, targetRendered?: number) => {
      if (!grid) return;
      const cols = getEffectiveCols();
      masonryItems = items;
      masonryCursor = 0;
      masonryActiveCols = cols;
      masonryColHeights = new Array<number>(cols).fill(0);
      grid.style.setProperty("--mp-cols", String(cols));

      const frag = document.createDocumentFragment();
      masonryColEls = [];
      for (let c = 0; c < cols; c++) {
        const col = document.createElement("div");
        col.className = "mp-masonry-col";
        masonryColEls.push(col);
        frag.appendChild(col);
      }
      grid.replaceChildren(frag);
      appendMasonryBatch(targetRendered ?? getBatchSize());
    };

    // ── Progressive Months Bento Engine ──────────────────────────────────────
    let pendingMonths: [string, { sortKey: number; start: number; items: typeof indexedPhotos }][] = [];
    let monthsFlat: typeof indexedPhotos = [];
    let monthsCursor = 0;

    const appendMonthsBatch = (count: number) => {
      if (!monthsView || monthsCursor >= pendingMonths.length) {
        if (monthsSentinel) monthsSentinel.hidden = true;
        return;
      }
      const end = Math.min(pendingMonths.length, monthsCursor + count);
      const frag = document.createDocumentFragment();

      for (let m = monthsCursor; m < end; m++) {
        const [monthLabel, group] = pendingMonths[m];
        const section = document.createElement("section");
        section.className = "mp-month-section";

        const heading = document.createElement("h2");
        heading.className = "mp-month-title";
        heading.textContent = monthLabel;
        section.appendChild(heading);

        const bento = document.createElement("div");
        bento.className = "mp-month-bento";

        const ordered = group.items;
        const hasHero = ordered.length >= 3;

        ordered.forEach((photo, idx) => {
          const card = document.createElement("a");
          card.href = photo.h;
          card.className = `mp-month-card${hasHero && idx === 0 ? " mp-month-card--hero" : ""}`;
          card.dataset.flipId = photo.h;
          card.dataset.pvIndex = String(group.start + idx);
          card.setAttribute("aria-label", `${photo.a || photo.al} (${monthLabel})`);

          const img = document.createElement("img");
          img.src = photo.p;
          if (photo.ss) img.srcset = photo.ss;
          img.sizes = hasHero && idx === 0 ? "(max-width: 640px) 66vw, 760px" : "(max-width: 640px) 33vw, 380px";
          img.alt = photo.al;
          img.className = "mp-month-card-img";
          img.loading = m === 0 && idx < 4 ? "eager" : "lazy";
          img.decoding = "async";
          card.appendChild(img);

          if (photo.dy) {
            const dayBadge = document.createElement("span");
            dayBadge.className = "mp-month-card-day";
            dayBadge.textContent = photo.dy;
            card.appendChild(dayBadge);
          }

          if (photo.a) {
            const info = document.createElement("div");
            info.className = "mp-month-card-info";
            info.textContent = photo.a;
            card.appendChild(info);
          }

          bento.appendChild(card);
        });

        section.appendChild(bento);
        frag.appendChild(section);
      }

      monthsView.appendChild(frag);
      monthsCursor = end;
      if (monthsSentinel) monthsSentinel.hidden = monthsCursor >= pendingMonths.length;
    };

    const renderMonthsBento = (items: typeof indexedPhotos) => {
      if (!monthsView) return;
      const grouped = new Map<string, { sortKey: number; start: number; items: typeof indexedPhotos }>();
      items.forEach((item) => {
        const existing = grouped.get(item.d);
        if (existing) existing.items.push(item);
        else grouped.set(item.d, { sortKey: item.ms, start: 0, items: [item] });
      });

      pendingMonths = Array.from(grouped.entries()).sort((a, b) => b[1].sortKey - a[1].sortKey);
      monthsFlat = [];
      for (const [, group] of pendingMonths) {
        group.items.sort((a, b) => a.ts - b.ts || b.f - a.f);
        group.start = monthsFlat.length;
        monthsFlat.push(...group.items);
      }
      monthsCursor = 0;
      monthsView.replaceChildren();
      appendMonthsBatch(3);
    };

    // Single IntersectionObserver handles progressive loading for both All Photos & Months
    if (typeof IntersectionObserver !== "undefined") {
      const batchObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            if (entry.target === gridSentinel && grid && !grid.hidden) {
              appendMasonryBatch(getBatchSize());
            } else if (entry.target === monthsSentinel && monthsView && !monthsView.hidden) {
              appendMonthsBatch(2);
            }
          }
        },
        { rootMargin: "1200px 0px" },
      );
      if (gridSentinel) batchObserver.observe(gridSentinel);
      if (monthsSentinel) batchObserver.observe(monthsSentinel);
      signal.addEventListener("abort", () => batchObserver.disconnect(), { once: true });
    }

    // ── Map Initialization ───────────────────────────────────────────────────
    const setMapStatus = (state: "loading" | "ready" | "error" | "empty", message?: string) => {
      if (!mapView || !mapStatus) return;
      mapView.dataset.mapState = state;
      if (mapStatusCopy) mapStatusCopy.textContent = message || (state === "loading" ? i18n.loadingMap : "");
      mapRetry?.toggleAttribute("hidden", state !== "error");
      mapStatus.hidden = state === "ready";
    };

    let mapLoading = false;
    const loadMap = async () => {
      if (mapLoading || mapController || !mapView) return;
      if (!mapDestinations.length) {
        setMapStatus("empty", i18n.emptyMap);
        return;
      }
      mapLoading = true;
      setMapStatus("loading", i18n.loadingMap);
      try {
        const { createPhotosMap, ensureMapStyles } = await import("../../scripts/photos-map");
        await ensureMapStyles();
        if (signal.aborted || activeNav !== "map") return;
        mapController = createPhotosMap({
          container: mapView,
          destinations: mapDestinations,
          basePath: i18n.basePath,
          onStateChange: setMapStatus,
          signal,
        });
        signal.addEventListener("abort", () => mapController?.destroy(), { once: true });
        applyState();
      } catch (err) {
        console.error("[photos-map] Failed to initialize map:", err);
        setMapStatus("error", i18n.initMapError);
      } finally {
        mapLoading = false;
      }
    };

    mapRetry?.addEventListener("click", () => {
      if (mapController) mapController.retry();
      else void loadMap();
    }, { signal });

    // ── State & Hash Sync ────────────────────────────────────────────────────
    const availableRegionNames = navButtons
      .map((btn) => btn.dataset.nav || "")
      .filter((nav) => nav.startsWith("region:"))
      .map((nav) => nav.slice(7));
    const availableAlbumSlugs = filterMenuItems
      .map((item) => item.dataset.filterVal || "")
      .filter((val) => val.startsWith("album:"))
      .map((val) => val.slice(6));
    const availableYears = Array.from(new Set(indexedPhotos.map((item) => item.y).filter(Boolean)));
    const availableMonths = Array.from(new Set(indexedPhotos.map((item) => item.d).filter(Boolean)));

    const syncUrlFromState = () => {
      const nextHash = getPhotosLibraryHash({
        nav: activeNav,
        seg: activeSeg,
        timeValue: activeTimeValue,
        filter: activeFilter,
      });
      const currentUrl = new URL(window.location.href);
      const nextLocalUrl = `${currentUrl.pathname}${currentUrl.search}${nextHash}`;
      if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextLocalUrl) {
        window.history.replaceState(window.history.state, "", nextLocalUrl);
      }
    };

    const syncFilterControls = () => {
      let labelText = i18n.allItems;
      filterMenuItems.forEach((btn) => {
        const selected = (btn.dataset.filterVal || "all") === activeFilter;
        btn.classList.toggle("is-selected", selected);
        btn.setAttribute("aria-checked", String(selected));
        if (selected && btn.dataset.filterText) labelText = btn.dataset.filterText;
      });
      if (filterLabel) filterLabel.textContent = labelText;
    };

    const syncSegControls = () => {
      segButtons.forEach((btn) => {
        const isCurrent = ((btn.dataset.seg as "all" | "years" | "months") || "all") === activeSeg;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });
    };

    const applyHashFromLocation = () => {
      const parsed = parsePhotosLibraryHash(window.location.hash, {
        availableRegions: availableRegionNames,
        availableAlbumSlugs,
        availableTimeValues: { years: availableYears, months: availableMonths },
      });
      activeNav = parsed.nav;
      activeSeg = parsed.seg;
      activeTimeValue = parsed.timeValue;
      activeFilter = parsed.filter;
      syncSegControls();
      syncFilterControls();
    };

    const renderYearsCards = (items: typeof indexedPhotos) => {
      if (!yearsView) return;
      const grouped = new Map<string, typeof indexedPhotos>();
      items.forEach((item) => {
        const list = grouped.get(item.y) || [];
        list.push(item);
        grouped.set(item.y, list);
      });

      const sortedYears = Array.from(grouped.entries()).sort((a, b) => a[0].localeCompare(b[0]));
      const gridEl = document.createElement("div");
      gridEl.className = "mp-years-grid";

      sortedYears.forEach(([yearLabel, yearItems]) => {
        const cover = yearItems.find((item) => item.f === 1) ?? yearItems[0];
        const card = document.createElement("button");
        card.type = "button";
        card.className = "mp-year-card";
        if (cover) card.dataset.flipId = cover.h;
        card.setAttribute("aria-label", `${i18n.openYearPrefix} ${yearLabel} (${yearItems.length} ${i18n.photosUnit})`);
        card.addEventListener("click", () => {
          activeTimeValue = yearLabel;
          scrollToTop();
          applyState();
        });

        if (cover) {
          const img = document.createElement("img");
          img.src = cover.p;
          if (cover.ss) img.srcset = cover.ss;
          img.sizes = "(max-width: 640px) 48vw, 560px";
          img.alt = `${yearLabel} — ${cover.a || cover.al}`;
          img.className = "mp-year-card-img";
          img.loading = "eager";
          img.decoding = "async";
          card.appendChild(img);
        }

        const title = document.createElement("span");
        title.className = "mp-year-card-title";
        title.textContent = yearLabel;
        card.appendChild(title);

        gridEl.appendChild(card);
      });

      yearsView.replaceChildren(gridEl);
    };

    let suppressUrlSync = false;

    const applyState = () => {
      if (!suppressUrlSync) syncUrlFromState();

      const compiledQ = compileQuery(activeQuery);
      const isMapNav = activeNav === "map";
      const isAlbumsMode = !isMapNav && activeNav === "albums";
      const isCollectionMode = isAlbumsMode;
      const isCuratedTimeView = !isMapNav && !isCollectionMode && (activeSeg === "years" || activeSeg === "months");

      app.classList.toggle("is-map-mode", isMapNav);
      app.classList.toggle("is-map-canvas", isMapNav);
      app.classList.toggle("is-curated-time", isCuratedTimeView || isCollectionMode);
      segLibrary?.classList.toggle("is-slot-hidden", isMapNav);
      segLibrary?.setAttribute("aria-hidden", String(isMapNav));
      segButtons.forEach((btn) => {
        const isCurrent = !isCollectionMode && !isMapNav && ((btn.dataset.seg as "all" | "years" | "months") || "all") === activeSeg;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });
      if (filterWrap) filterWrap.hidden = isMapNav;
      if (canvasHead) canvasHead.hidden = isMapNav;
      if (footerEl) footerEl.hidden = isMapNav;
      if (mapView) mapView.hidden = !isMapNav;

      navButtons.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.nav === activeNav);
      });

      if (isMapNav) {
        void loadMap();
        const matchingSlugs = compiledQ
          ? new Set(
              indexedMapDestinations
                .filter((d) => matchesCompiledQuery(d.normSearch, d.compactSearch, compiledQ))
                .map((d) => d.slug),
            )
          : null;
        mapController?.setMode(activeMapMode);
        mapController?.setVisible(true);
        mapController?.setFilteredSlugs(matchingSlugs);
        if (gridView) gridView.hidden = true;
        if (albumsView) albumsView.hidden = true;
        return;
      } else {
        mapController?.setVisible(false);
      }

      if (gridView) gridView.hidden = isAlbumsMode;
      if (albumsView) albumsView.hidden = !isAlbumsMode;

      if (isAlbumsMode) {
        let visibleAlbums = 0;
        const filterRegion = activeFilter.startsWith("region:") ? activeFilter.slice(7) : null;
        indexedFolders.forEach((item) => {
          const matchFilter = !filterRegion || item.region === filterRegion;
          const show = matchFilter && matchesCompiledQuery(item.normSearch, item.compactSearch, compiledQ);
          if (item.el.hidden !== !show) item.el.hidden = !show;
          if (show) visibleAlbums++;
        });
        if (headingEl) headingEl.textContent = i18n.albums;
        if (subheadingEl) subheadingEl.textContent = `${visibleAlbums} ${i18n.destinationsUnit}`;
        return;
      }

      const navRegion = activeNav.startsWith("region:") ? activeNav.slice(7) : null;
      const filterRegion = activeFilter.startsWith("region:") ? activeFilter.slice(7) : null;
      const filterAlbum = activeFilter.startsWith("album:") ? activeFilter.slice(6) : null;

      const baseMatched = indexedPhotos.filter((item) => {
        if (navRegion && item.r !== navRegion) return false;
        if (activeFilter === "featured" && item.f !== 1) return false;
        if (filterRegion && item.r !== filterRegion) return false;
        if (filterAlbum && item.s !== filterAlbum) return false;
        return matchesCompiledQuery(item.q, item.compactSearch, compiledQ);
      });

      let visibleCount = 0;

      if (activeSeg === "years") {
        const yearCounts = new Map<string, number>();
        baseMatched.forEach((item) => yearCounts.set(item.y, (yearCounts.get(item.y) || 0) + 1));

        if (activeTimeValue !== "all" && !yearCounts.has(activeTimeValue)) {
          activeTimeValue = "all";
        }

        if (grid) grid.hidden = true;
        if (gridSentinel) gridSentinel.hidden = true;

        if (activeTimeValue === "all") {
          if (timeBar) timeBar.hidden = true;
          if (monthsView) monthsView.hidden = true;
          if (monthsSentinel) monthsSentinel.hidden = true;
          if (yearsView) yearsView.hidden = baseMatched.length === 0;
          renderYearsCards(baseMatched);
          visibleCount = baseMatched.length;
        } else {
          if (yearsView) yearsView.hidden = true;
          const filteredYearItems = baseMatched.filter((item) => item.y === activeTimeValue);
          visibleCount = filteredYearItems.length;

          if (timeBar) {
            timeBar.hidden = yearCounts.size === 0;
            const frag = document.createDocumentFragment();
            const allBtn = document.createElement("button");
            allBtn.type = "button";
            allBtn.className = "mp-time-pill";
            allBtn.innerHTML = `<span>${i18n.allYearsBack}</span><span class="mp-time-pill-count">${baseMatched.length}</span>`;
            allBtn.addEventListener("click", () => {
              activeTimeValue = "all";
              scrollToTop();
              applyState();
            });
            frag.appendChild(allBtn);

            Array.from(yearCounts.entries())
              .sort((a, b) => a[0].localeCompare(b[0]))
              .forEach(([yearKey, count]) => {
                const pill = document.createElement("button");
                pill.type = "button";
                pill.className = `mp-time-pill${activeTimeValue === yearKey ? " is-active" : ""}`;
                pill.innerHTML = `<span>${yearKey}</span><span class="mp-time-pill-count">${count}</span>`;
                pill.addEventListener("click", () => {
                  activeTimeValue = yearKey;
                  scrollToTop();
                  applyState();
                });
                frag.appendChild(pill);
              });
            timeBar.replaceChildren(frag);
          }

          if (monthsView) monthsView.hidden = visibleCount === 0;
          renderMonthsBento(filteredYearItems);
        }
      } else if (activeSeg === "months") {
        const monthMap = new Map<string, { count: number; sortKey: number }>();
        baseMatched.forEach((item) => {
          const existing = monthMap.get(item.d);
          if (existing) existing.count++;
          else monthMap.set(item.d, { count: 1, sortKey: item.ms });
        });

        if (activeTimeValue !== "all" && !monthMap.has(activeTimeValue)) {
          activeTimeValue = "all";
        }

        if (grid) grid.hidden = true;
        if (gridSentinel) gridSentinel.hidden = true;
        if (yearsView) yearsView.hidden = true;

        const filteredMonthItems =
          activeTimeValue === "all"
            ? baseMatched
            : baseMatched.filter((item) => item.d === activeTimeValue);
        visibleCount = filteredMonthItems.length;

        if (timeBar) {
          timeBar.hidden = activeTimeValue === "all";
          if (activeTimeValue !== "all") {
            const frag = document.createDocumentFragment();
            const allBtn = document.createElement("button");
            allBtn.type = "button";
            allBtn.className = "mp-time-pill";
            allBtn.innerHTML = `<span>${i18n.allMonthsBack}</span><span class="mp-time-pill-count">${baseMatched.length}</span>`;
            allBtn.addEventListener("click", () => {
              activeTimeValue = "all";
              scrollToTop();
              applyState();
            });
            frag.appendChild(allBtn);

            Array.from(monthMap.entries())
              .sort((a, b) => b[1].sortKey - a[1].sortKey)
              .forEach(([monthKey, meta]) => {
                const pill = document.createElement("button");
                pill.type = "button";
                pill.className = `mp-time-pill${activeTimeValue === monthKey ? " is-active" : ""}`;
                pill.innerHTML = `<span>${monthKey}</span><span class="mp-time-pill-count">${meta.count}</span>`;
                pill.addEventListener("click", () => {
                  activeTimeValue = monthKey;
                  scrollToTop();
                  applyState();
                });
                frag.appendChild(pill);
              });
            timeBar.replaceChildren(frag);
          }
        }

        if (monthsView) monthsView.hidden = visibleCount === 0;
        renderMonthsBento(filteredMonthItems);
      } else {
        if (grid) grid.hidden = false;
        if (yearsView) yearsView.hidden = true;
        if (monthsView) monthsView.hidden = true;
        if (monthsSentinel) monthsSentinel.hidden = true;
        if (timeBar && !timeBar.hidden) timeBar.hidden = true;
        visibleCount = baseMatched.length;
        resetMasonry(baseMatched);
      }

      const noResults = visibleCount === 0;
      if (emptyEl) emptyEl.hidden = !noResults;
      // When nothing matches, keep only the "No photos match" line: hide the reset button and footer.
      if (resetBtn) resetBtn.hidden = true;
      if (footerEl) footerEl.hidden = noResults;

      const navLabels: Record<string, string> = {
        library:
          activeSeg === "years"
            ? activeTimeValue === "all"
              ? i18n.years
              : activeTimeValue
            : activeSeg === "months"
              ? activeTimeValue === "all"
                ? i18n.months
                : activeTimeValue
              : i18n.allPhotos,
        map: i18n.map,
        featured: i18n.featured,
      };
      if (headingEl) {
        headingEl.textContent = (navRegion ? i18n.regionLabels[navRegion] || navRegion : null) || navLabels[activeNav] || i18n.allPhotos;
      }
      if (subheadingEl) {
        subheadingEl.textContent = `${visibleCount} ${i18n.itemsSuffix}`;
      }
    };

    const ZOOM_STORAGE_KEY = "mp-photos-cols";
    const SIDEBAR_STORAGE_KEY = "mp-photos-sidebar-collapsed";

    try {
      if (!mobileSidebarMq.matches && localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1") {
        app.classList.add("sidebar-collapsed");
        sidebarToggle?.setAttribute("aria-pressed", "false");
      } else if (mobileSidebarMq.matches) {
        sidebarToggle?.setAttribute("aria-pressed", "false");
      }
    } catch {}

    sidebarToggle?.addEventListener(
      "click",
      () => {
        if (mobileSidebarMq.matches) {
          const open = app.classList.toggle("mobile-sidebar-open");
          if (sidebarBackdrop) sidebarBackdrop.hidden = !open;
          document.body.style.overflow = open ? "hidden" : "";
          sidebarToggle.setAttribute("aria-pressed", String(open));
          return;
        }
        const collapsed = app.classList.toggle("sidebar-collapsed");
        sidebarToggle.setAttribute("aria-pressed", String(!collapsed));
        try {
          localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "1" : "0");
        } catch {}
      },
      { signal },
    );

    sidebarBackdrop?.addEventListener("click", closeMobileSidebar, { signal });

    const handleBreakpointChange = () => {
      closeMobileSidebar();
      if (grid && !grid.hidden && getEffectiveCols() !== masonryActiveCols) {
        resetMasonry(masonryItems, Math.max(getBatchSize(), masonryCursor));
      }
    };
    mobileSidebarMq.addEventListener("change", handleBreakpointChange, { signal });
    phoneMq.addEventListener("change", handleBreakpointChange, { signal });

    infoToggle?.addEventListener(
      "click",
      () => {
        const active = app.classList.toggle("show-info");
        infoToggle.classList.toggle("is-active", active);
        infoToggle.setAttribute("aria-pressed", String(active));
      },
      { signal },
    );

    const MIN_COLS = 3;
    const MAX_COLS = 7;
    const sliderToCols = (sliderVal: number) => MAX_COLS + MIN_COLS - sliderVal;
    const colsToSlider = (cols: number) => MAX_COLS + MIN_COLS - cols;

    let zoomRaf = 0;
    const setCols = (val: number, persist = true) => {
      const clamped = Math.max(MIN_COLS, Math.min(MAX_COLS, val));
      if (zoomSlider) zoomSlider.value = String(colsToSlider(clamped));
      if (clamped !== desktopCols) {
        desktopCols = clamped;
        if (zoomRaf) cancelAnimationFrame(zoomRaf);
        zoomRaf = requestAnimationFrame(() => {
          zoomRaf = 0;
          if (grid && !grid.hidden && getEffectiveCols() !== masonryActiveCols) {
            resetMasonry(masonryItems, Math.max(getBatchSize(), masonryCursor));
          }
        });
      }
      if (persist) {
        try {
          localStorage.setItem(ZOOM_STORAGE_KEY, String(clamped));
        } catch {}
      }
    };
    signal.addEventListener("abort", () => {
      if (zoomRaf) cancelAnimationFrame(zoomRaf);
    }, { once: true });

    try {
      const savedCols = Number(localStorage.getItem(ZOOM_STORAGE_KEY));
      if (Number.isFinite(savedCols) && savedCols >= MIN_COLS && savedCols <= MAX_COLS) {
        desktopCols = savedCols;
        if (zoomSlider) zoomSlider.value = String(colsToSlider(savedCols));
      }
    } catch {}

    zoomSlider?.addEventListener("input", () => setCols(sliderToCols(Number(zoomSlider.value))), { signal });
    zoomOutBtn?.addEventListener("click", () => setCols(desktopCols + 1), { signal });
    zoomInBtn?.addEventListener("click", () => setCols(desktopCols - 1), { signal });

    segButtons.forEach((btn) => {
      btn.addEventListener(
        "click",
        () => {
          const nextSeg = (btn.dataset.seg as "all" | "years" | "months") || "all";
          if (nextSeg !== activeSeg) {
            activeSeg = nextSeg;
            activeTimeValue = "all";
          }
          syncSegControls();
          if (activeNav === "albums") {
            activeNav = "library";
          }
          scrollToTop();
          flipLayout(app, applyState);
        },
        { signal },
      );
    });

    navButtons.forEach((btn) => {
      btn.addEventListener(
        "click",
        () => {
          const nextNav = btn.dataset.nav || "library";
          const changed = nextNav !== activeNav;
          activeNav = nextNav;
          closeMobileSidebar();
          if (changed) scrollToTop();
          applyState();
        },
        { signal },
      );
    });

    const closeFilterMenu = () => {
      if (!filterMenu || !filterTrigger) return;
      filterMenu.hidden = true;
      filterTrigger.setAttribute("aria-expanded", "false");
    };

    filterTrigger?.addEventListener(
      "click",
      (e) => {
        e.stopPropagation();
        if (!filterMenu) return;
        const nextOpen = filterMenu.hidden;
        filterMenu.hidden = !nextOpen;
        filterTrigger.setAttribute("aria-expanded", String(nextOpen));
      },
      { signal },
    );

    filterMenuItems.forEach((item) => {
      item.addEventListener(
        "click",
        () => {
          activeFilter = item.dataset.filterVal || "all";
          syncFilterControls();
          closeFilterMenu();
          scrollToTop();
          flipLayout(app, applyState);
        },
        { signal },
      );
    });

    document.addEventListener(
      "click",
      (e) => {
        if (filterMenu && !filterMenu.hidden && !filterWrap?.contains(e.target as Node)) {
          closeFilterMenu();
        }
      },
      { signal },
    );

    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") {
          if (filterMenu && !filterMenu.hidden) closeFilterMenu();
          if (app.classList.contains("mobile-sidebar-open")) closeMobileSidebar();
        }
      },
      { signal },
    );

    let searchTimer = 0;
    searchInput?.addEventListener(
      "input",
      () => {
        activeQuery = searchInput.value;
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => {
          applyState();
        }, 80);
      },
      { signal },
    );
    signal.addEventListener("abort", () => window.clearTimeout(searchTimer), { once: true });

    resetBtn?.addEventListener(
      "click",
      () => {
        activeNav = "library";
        activeFilter = "all";
        activeQuery = "";
        syncFilterControls();
        if (searchInput) searchInput.value = "";
        scrollToTop();
        applyState();
      },
      { signal },
    );


    window.addEventListener(
      "hashchange",
      () => {
        suppressUrlSync = true;
        applyHashFromLocation();
        applyState();
        suppressUrlSync = false;
        syncUrlFromState();
      },
      { signal },
    );

    // ── Photo viewer ─────────────────────────────────────────────────────────
    // A photo opens in the viewer over the list it was clicked in; the link to its
    // album stays for new-tab clicks, crawlers and the viewer's "Open album" button.
    let viewerModule: Promise<typeof import("../../scripts/photo-viewer")> | null = null;
    const loadViewer = () => (viewerModule ??= import("../../scripts/photo-viewer"));

    const bindViewer = (container: HTMLElement | null, getList: () => CompactPhoto[]) => {
      if (!container) return;
      container.addEventListener(
        "click",
        (event) => {
          if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-pv-index]");
          if (!link || !container.contains(link)) return;
          const list = getList();
          const index = Number(link.dataset.pvIndex);
          if (!Number.isInteger(index) || !list[index]) return;
          event.preventDefault();
          void loadViewer().then(({ openPhotoViewer }) => {
            if (signal.aborted) return;
            openPhotoViewer({
              photos: list.map(toViewerPhoto),
              index,
              onClose: (lastIndex) => {
                const cell = container.querySelector<HTMLElement>(`a[data-pv-index="${lastIndex}"]`);
                cell?.scrollIntoView({ block: "nearest" });
              },
              origin: (i) => container.querySelector<HTMLElement>(`a[data-pv-index="${i}"]`),
            });
          });
        },
        { signal },
      );
      container.addEventListener("pointerenter", () => void loadViewer(), { signal, once: true });
    };

    bindViewer(grid, () => masonryItems);
    bindViewer(monthsView, () => monthsFlat);
    signal.addEventListener("abort", () => {
      void viewerModule?.then(({ closePhotoViewer }) => closePhotoViewer());
    }, { once: true });

    applyHashFromLocation();
    applyState();
  }

