import FinderFolderIcon from "./FinderFolderIcon";
import PhotosPage from "@/components/shell/PhotosPage";
import { canonicalUrl, collectionPageSchema } from "../../lib/seo";
import { styleAttr } from "@/lib/jsx-helpers";
import A from "@/components/next/A";
import "./PhotosIndexPage.styles.css";
import "../../styles/photo-viewer.css";
import PhotosIndexPageScript from "./PhotosIndexPage.script";


import { getPhotosIndexData } from "./photos-index-data";
export default async function PhotosIndexPage(props: Record<string, any> & { children?: React.ReactNode; currentPath?: string }) {
const { photosUi, photosBasePath, regionLabel, normalizeSearchServer, locations, enhancedLocations, initialGridPhotos, availableRegions, mapDestinations } = await getPhotosIndexData();
const folderDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

const safeInlineJson = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

const photosUrl = canonicalUrl(photosBasePath);
const photosSchema = collectionPageSchema({
  url: photosUrl,
  title: "Photography & Travel Journals — Phuc Loc Nguyen",
  description: photosUi.seoDescription(locations.length),
  items: enhancedLocations.map((loc) => ({
    name: loc.displayName,
    url: `${photosBasePath}/${loc.slug}`,
    description: loc.displaySeoDescription,
    image: loc.heroPhoto || undefined,
  })),
});

const scriptI18n = {
  basePath: photosBasePath,
  allItems: photosUi.allItems,
  allPhotos: photosUi.allPhotos,
  years: photosUi.years,
  months: photosUi.months,
  map: photosUi.map,
  featured: photosUi.featured,
  albums: photosUi.albums,
  loadingMap: photosUi.loadingMap,
  emptyMap: "No photo locations are available yet.",
  initMapError: "The interactive map could not be initialized. Try again.",
  destinationsUnit: "Destinations",
  allYearsBack: "← All Years",
  allMonthsBack: "← All Months",
  openYearPrefix: "Open",
  photosUnit: "photos",
  itemsSuffix: "Items · Leica Q3, Nikon Zf & iPhone",
  archiveFallback: "Archive",
  regionLabels: photosUi.regionLabels,
};

  return (
    <><PhotosPage title={photosUi.seoTitle} pageTitle={photosUi.pageTitle} description={photosUi.seoDescription(locations.length)} currentPath={photosBasePath} maxWidthVariant="gallery" fullBleed={true} schema={photosSchema}>
  <div className="mp-app" id="mp-app" data-photos-i18n={JSON.stringify(scriptI18n)} data-photos-src="/api/photos-index.json" data-scope-jzwtrvud="">
    
    <div className="mp-toolbar" role="toolbar" aria-label={photosUi.toolbarAria} data-scope-jzwtrvud="">
      <div className="mp-toolbar-left" data-scope-jzwtrvud="">
        <button type="button" id="mp-sidebar-toggle" className="mp-icon-btn" aria-label={photosUi.toggleSidebar} aria-pressed="true" title={photosUi.toggleSidebar} data-scope-jzwtrvud="">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
            <rect x="3" y="3" width="18" height="18" rx="2" data-scope-jzwtrvud="" />
            <path d="M9 3v18" data-scope-jzwtrvud="" />
          </svg>
        </button>

        <div className="mp-zoom-control" aria-label={photosUi.thumbnailSizeAria} data-scope-jzwtrvud="">
          <button type="button" id="mp-zoom-out" className="mp-zoom-btn" aria-label={photosUi.smallerThumbnails} data-scope-jzwtrvud=""><svg viewBox="0 0 82.666015625 13.0380859375" width="9.97" height="1.57" fill="currentColor" aria-hidden="true" data-scope-jzwtrvud=""><g transform="matrix(1 0 0 1 -12.451152343749982 41.7490234375)" data-scope-jzwtrvud=""><path d="M 18.8477 -28.7109 L 88.7207 -28.7109 C 92.1387 -28.7109 95.1172 -31.6406 95.1172 -35.2051 C 95.1172 -38.7207 92.1387 -41.6992 88.7207 -41.6992 L 18.8477 -41.6992 C 15.5273 -41.6992 12.4512 -38.7207 12.4512 -35.2051 C 12.4512 -31.6406 15.5273 -28.7109 18.8477 -28.7109 Z" data-scope-jzwtrvud="" /></g></svg></button>
          <input id="mp-zoom-slider" type="range" min="3" max="7" defaultValue="5" aria-label={photosUi.gridColumnsAria} data-scope-jzwtrvud="" />
          <button type="button" id="mp-zoom-in" className="mp-zoom-btn" aria-label={photosUi.largerThumbnails} data-scope-jzwtrvud=""><svg viewBox="0 0 82.8126220703125 82.8603515625" width="9.99" height="10" fill="currentColor" aria-hidden="true" data-scope-jzwtrvud=""><g transform="matrix(1 0 0 1 -12.451206054687418 76.66015625)" data-scope-jzwtrvud=""><path d="M 18.9453 -28.7598 L 47.3633 -28.7598 L 47.3633 -0.341797 C 47.3633 3.22266 50.293 6.15234 53.8574 6.15234 C 57.4219 6.15234 60.3516 3.22266 60.3516 -0.341797 L 60.3516 -28.7598 L 88.7695 -28.7598 C 92.334 -28.7598 95.2637 -31.6406 95.2637 -35.2539 C 95.2637 -38.8184 92.334 -41.748 88.7695 -41.748 L 60.3516 -41.748 L 60.3516 -70.166 C 60.3516 -73.7305 57.4219 -76.6602 53.8574 -76.6602 C 50.293 -76.6602 47.3633 -73.7305 47.3633 -70.166 L 47.3633 -41.748 L 18.9453 -41.748 C 15.3809 -41.748 12.4512 -38.8184 12.4512 -35.2539 C 12.4512 -31.6406 15.3809 -28.7598 18.9453 -28.7598 Z" data-scope-jzwtrvud="" /></g></svg></button>
        </div>
      </div>

      <div className="mp-segmented" id="mp-seg-library" role="tablist" aria-label={photosUi.timeViewAria} data-scope-jzwtrvud="">
        <button type="button" className="mp-seg-btn" role="tab" aria-selected="false" data-seg="years" data-scope-jzwtrvud="">{photosUi.years}</button>
        <button type="button" className="mp-seg-btn" role="tab" aria-selected="false" data-seg="months" data-scope-jzwtrvud="">{photosUi.months}</button>
        <button type="button" className="mp-seg-btn is-active" role="tab" aria-selected="true" data-seg="all" data-scope-jzwtrvud="">{photosUi.allPhotos}</button>
      </div>

      <div className="mp-toolbar-right" data-scope-jzwtrvud="">
        <button type="button" id="mp-info-toggle" className="mp-icon-btn" aria-label={photosUi.showInfo} aria-pressed="false" title={photosUi.showInfo} data-scope-jzwtrvud="">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
            <circle cx="12" cy="12" r="9" data-scope-jzwtrvud="" />
            <path d="M12 16v-4" data-scope-jzwtrvud="" />
            <path d="M12 8h.01" data-scope-jzwtrvud="" />
          </svg>
        </button>

        <label className="mp-search" data-scope-jzwtrvud="">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
            <circle cx="11" cy="11" r="8" data-scope-jzwtrvud="" />
            <path d="m21 21-4.3-4.3" data-scope-jzwtrvud="" />
          </svg>
          <input id="mp-search-input" type="search" placeholder={photosUi.searchPlaceholder} aria-label={photosUi.searchAria} autoComplete="off" data-scope-jzwtrvud="" />
        </label>
      </div>
    </div>

    
    <div className="mp-body" data-scope-jzwtrvud="">
      <div className="mp-sidebar-backdrop" id="mp-sidebar-backdrop" hidden aria-hidden="true" data-scope-jzwtrvud="" />

      
      <aside className="mp-sidebar" id="mp-sidebar" aria-label={photosUi.sidebarAria} data-scope-jzwtrvud="">
        <div className="mp-sidebar-section" data-scope-jzwtrvud="">
          <div className="mp-sidebar-heading" data-scope-jzwtrvud="">{photosUi.sectionPhotos}</div>
          <button type="button" className="mp-nav-item is-active" data-nav="library" data-scope-jzwtrvud="">
            <svg width="16" height="13" viewBox="0 0 250 202" fill="none" aria-hidden="true" data-scope-jzwtrvud="">
              <path d="M30.3 26.4 159.8 4.6c12.7-2.2 24.8 6.4 27 19.1l2.9 17.1H87.3c-21.2 0-38.4 17.2-38.4 38.4v85.1c-10.5-.6-19.5-8.3-21.3-19.1L11.1 53.3C8.9 40.6 17.5 28.5 30.3 26.4Z" fill="#80B9FF" data-scope-jzwtrvud="" />
              <rect x="59.6" y="51.4" width="179.1" height="139" rx="25" fill="#087BFA" data-scope-jzwtrvud="" />
              <circle cx="120.2" cy="102.8" r="19.5" fill="#fff" data-scope-jzwtrvud="" />
              <path d="m70.2 162.9 24-22.4c6-5.6 13.8-5.7 19.8-.3l16.4 14 37.1-33.7c7.2-6.5 15.4-5.3 22.5 1.3l38.8 34.5v8.6c0 8.9-7.2 16.1-16.1 16.1H86.2c-9 0-16-7.2-16-16.1v-2Z" fill="#fff" data-scope-jzwtrvud="" />
            </svg>
            <span data-scope-jzwtrvud="">{photosUi.library}</span>
          </button>
          <button type="button" className="mp-nav-item" data-nav="map" data-scope-jzwtrvud="">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
              <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" data-scope-jzwtrvud="" />
              <line x1="9" y1="3" x2="9" y2="18" data-scope-jzwtrvud="" />
              <line x1="15" y1="6" x2="15" y2="21" data-scope-jzwtrvud="" />
            </svg>
            <span data-scope-jzwtrvud="">{photosUi.map}</span>
          </button>
          <button type="button" className="mp-nav-item" data-nav="albums" data-scope-jzwtrvud="">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
              <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" data-scope-jzwtrvud="" />
            </svg>
            <span data-scope-jzwtrvud="">{photosUi.albums}</span>
          </button>
        </div>
      </aside>

      
      <section className="mp-canvas" id="mp-canvas" aria-label={photosUi.pageTitle} data-scope-jzwtrvud="">
        <div className="mp-canvas-head" data-scope-jzwtrvud="">
          <div className="mp-canvas-title-wrap" data-scope-jzwtrvud="">
            <h1 id="mp-heading" className="mp-heading" data-scope-jzwtrvud="">{photosUi.allPhotos}</h1>
            <span id="mp-subheading" className="mp-subheading" data-scope-jzwtrvud="">
              {photosUi.subheading(locations.length)}
            </span>
          </div>

          <div className="mp-filter-wrap" id="mp-filter-wrap" data-scope-jzwtrvud="">
            <button type="button" id="mp-filter-trigger" className="mp-filter-pill" aria-haspopup="menu" aria-expanded="false" data-scope-jzwtrvud="">
              <span className="mp-filter-prefix" data-scope-jzwtrvud="">{photosUi.filterBy}</span>
              <strong id="mp-filter-label" data-scope-jzwtrvud="">{photosUi.allItems}</strong>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
                <path d="m6 9 6 6 6-6" data-scope-jzwtrvud="" />
              </svg>
            </button>

            <div id="mp-filter-menu" className="mp-popover-menu" role="menu" aria-label={photosUi.filterMenuAria} hidden data-scope-jzwtrvud="">
              <button type="button" className="mp-menu-item is-selected" role="menuitemradio" aria-checked="true" data-filter-val="all" data-filter-text={photosUi.allItems} data-scope-jzwtrvud="">
                <span className="mp-menu-check" aria-hidden="true" data-scope-jzwtrvud="">✓</span>
                <svg className="mp-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" data-scope-jzwtrvud="">
                  <rect x="3" y="3" width="5" height="5" rx="1" data-scope-jzwtrvud="" />
                  <rect x="10" y="3" width="5" height="5" rx="1" data-scope-jzwtrvud="" />
                  <rect x="17" y="3" width="4" height="5" rx="1" data-scope-jzwtrvud="" />
                  <rect x="3" y="10" width="5" height="5" rx="1" data-scope-jzwtrvud="" />
                  <rect x="10" y="10" width="5" height="5" rx="1" data-scope-jzwtrvud="" />
                  <rect x="17" y="10" width="4" height="5" rx="1" data-scope-jzwtrvud="" />
                  <rect x="3" y="17" width="5" height="4" rx="1" data-scope-jzwtrvud="" />
                  <rect x="10" y="17" width="5" height="4" rx="1" data-scope-jzwtrvud="" />
                  <rect x="17" y="17" width="4" height="4" rx="1" data-scope-jzwtrvud="" />
                </svg>
                <span data-scope-jzwtrvud="">{photosUi.allItems}</span>
              </button>

              <div className="mp-menu-divider" role="separator" data-scope-jzwtrvud="" />

              <button type="button" className="mp-menu-item" role="menuitemradio" aria-checked="false" data-filter-val="featured" data-filter-text={photosUi.featured} data-scope-jzwtrvud="">
                <span className="mp-menu-check" aria-hidden="true" data-scope-jzwtrvud="">✓</span>
                <svg className="mp-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" data-scope-jzwtrvud="">
                  <line x1="4" y1="6" x2="20" y2="6" data-scope-jzwtrvud="" />
                  <circle cx="9" cy="6" r="2" fill="currentColor" data-scope-jzwtrvud="" />
                  <line x1="4" y1="12" x2="20" y2="12" data-scope-jzwtrvud="" />
                  <circle cx="15" cy="12" r="2" fill="currentColor" data-scope-jzwtrvud="" />
                  <line x1="4" y1="18" x2="20" y2="18" data-scope-jzwtrvud="" />
                  <circle cx="10" cy="18" r="2" fill="currentColor" data-scope-jzwtrvud="" />
                </svg>
                <span data-scope-jzwtrvud="">{photosUi.featured}</span>
              </button>

              <div className="mp-menu-divider" role="separator" data-scope-jzwtrvud="" />

              {availableRegions.map((region, __key: number) => (
                <button key={__key} type="button" className="mp-menu-item" role="menuitemradio" aria-checked="false" data-filter-val={`region:${region}`} data-filter-text={regionLabel(region)} data-scope-jzwtrvud="">
                  <span className="mp-menu-check" aria-hidden="true" data-scope-jzwtrvud="">✓</span>
                  <svg className="mp-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" data-scope-jzwtrvud="" />
                    <circle cx="12" cy="10" r="2.5" data-scope-jzwtrvud="" />
                  </svg>
                  <span data-scope-jzwtrvud="">{regionLabel(region)}</span>
                </button>
              ))}

              {/* Album entries stay in the DOM (hidden) so #album/<slug> links still resolve and label the filter. */}
              <div className="mp-menu-scroll" hidden data-scope-jzwtrvud="">
                {enhancedLocations.map((loc, __key: number) => (
                  <button key={__key} type="button" className="mp-menu-item" role="menuitemradio" aria-checked="false" data-filter-val={`album:${loc.slug}`} data-filter-text={loc.displayName} data-scope-jzwtrvud="">
                    <span className="mp-menu-check" aria-hidden="true" data-scope-jzwtrvud="">✓</span>
                    <svg className="mp-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-scope-jzwtrvud="">
                      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" data-scope-jzwtrvud="" />
                    </svg>
                    <span data-scope-jzwtrvud="">{loc.displayName}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        
        <div id="mp-grid-view" className="mp-grid-view" data-scope-jzwtrvud="">
          <div id="mp-time-bar" className="mp-time-bar" role="tablist" aria-label={photosUi.timeViewAria} hidden data-scope-jzwtrvud="" />
          <div id="mp-years-view" className="mp-years-view" hidden data-scope-jzwtrvud="" />
          <div id="mp-months-view" className="mp-months-view" hidden data-scope-jzwtrvud="" />
          <div id="mp-months-sentinel" className="mp-sentinel" aria-hidden="true" hidden data-scope-jzwtrvud="" />

          <div id="mp-grid" className="mp-grid" style={{"--mp-cols":"5"} as React.CSSProperties} data-scope-jzwtrvud="">
            {initialGridPhotos.map((photo, idx) => (
              <A key={idx} href={`${photosBasePath}/${photo.slug}#${photo.detailId}`} className="mp-cell" data-scope-jzwtrvud="">
                <div className="mp-cell-media" style={styleAttr(`aspect-ratio: ${photo.previewWidth} / ${photo.previewHeight};`)} data-scope-jzwtrvud="">
                  <img src={photo.previewSrc} srcSet={photo.previewSrcSet || undefined} sizes={photo.previewSizes} alt={photo.alt} width={photo.previewWidth} height={photo.previewHeight} loading={idx < 12 ? "eager" : "lazy"} decoding="async" data-scope-jzwtrvud="" />
                </div>
                <div className="mp-cell-info" data-scope-jzwtrvud="">
                  <span data-scope-jzwtrvud="">{photo.albumName}</span>
                </div>
              </A>
            ))}
          </div>
          <div id="mp-grid-sentinel" className="mp-sentinel" aria-hidden="true" data-scope-jzwtrvud="" />

          <div id="mp-empty" className="mp-empty" hidden data-scope-jzwtrvud="">
            <p id="mp-empty-msg" data-scope-jzwtrvud="">{photosUi.emptyMsg}</p>
            <button type="button" id="mp-reset-btn" className="mp-reset-btn" data-scope-jzwtrvud="">{photosUi.showAllPhotos}</button>
          </div>
        </div>

        
        <div id="mp-albums-view" className="mp-albums-view" hidden data-scope-jzwtrvud="">
          <div className="finder-list-head" aria-hidden="true" data-scope-jzwtrvud="">
            <span data-scope-jzwtrvud="">Name</span>
            <span data-scope-jzwtrvud="">Date Added</span>
          </div>
          <div id="mp-folders-grid" className="glass-folder-grid" data-scope-jzwtrvud="">
            {enhancedLocations.map((loc, __key: number) => (
              <A key={__key} className="glass-folder-item" href={`${photosBasePath}/${loc.slug}`} data-region={loc.region} data-search={normalizeSearchServer(`${loc.displayName} ${loc.region} ${loc.displayRegion} ${loc.displayCountry} ${loc.displayHeadline} ${loc.slug}`)} data-href={`${photosBasePath}/${loc.slug}`} data-scope-jzwtrvud="">
                <FinderFolderIcon className="glass-folder-icon" />
                <span className="finder-folder-name" data-scope-jzwtrvud="">{loc.displayName}</span>
                <span className="finder-folder-row-meta" data-scope-jzwtrvud="">
                  <span className="finder-folder-count" data-scope-jzwtrvud="">{loc.photoCount} {loc.photoCount === 1 ? "photo" : "photos"}</span>
                  {loc.updatedTimestamp > 0 && <span className="finder-folder-date" data-scope-jzwtrvud="">{folderDate.format(new Date(loc.updatedTimestamp))}</span>}
                </span>
              </A>
            ))}
          </div>
        </div>

        
        <div id="mp-map-view" className="mp-map-view" hidden data-scope-jzwtrvud="">
          <div id="mp-map-canvas" className="mp-map-canvas" aria-label={photosUi.map} data-scope-jzwtrvud="" />

          <div id="mp-map-status" className="mp-map-status" role="status" aria-live="polite" data-scope-jzwtrvud="">
            <span data-map-status-copy="" data-scope-jzwtrvud="">{photosUi.loadingMap}</span>
            <button type="button" data-map-retry="" hidden data-scope-jzwtrvud="">{photosUi.tryAgain}</button>
          </div>

          
          <div id="mp-map-card" className="mp-map-card" hidden data-scope-jzwtrvud="">
            <button type="button" id="mp-map-card-close" className="mp-map-card-close" aria-label={photosUi.closePreview} data-scope-jzwtrvud="">×</button>
            <img data-card-img="" alt="" className="mp-map-card-img" loading="lazy" decoding="async" data-scope-jzwtrvud="" />
            <div className="mp-map-card-body" data-scope-jzwtrvud="">
              <div className="mp-map-card-title" data-card-title="" data-scope-jzwtrvud="" />
              <div className="mp-map-card-meta" data-card-meta="" data-scope-jzwtrvud="" />
              <p className="mp-map-card-headline" data-card-headline="" data-scope-jzwtrvud="" />
              {/* Plain <a>: photos-map.ts rewrites href per pin, which next/link would ignore on click. */}
              <a data-card-link="" href={photosBasePath} className="mp-map-card-link" data-scope-jzwtrvud="">{photosUi.openAlbum}</a>
            </div>
          </div>

          
          <div className="mp-map-controls" aria-label={photosUi.mapControlsAria} data-scope-jzwtrvud="">
            <div className="mp-map-zoom-pill" data-scope-jzwtrvud="">
              <button type="button" id="mp-map-zoom-out" className="mp-map-ctrl-btn" aria-label={photosUi.zoomOut} data-scope-jzwtrvud="">−</button>
              <span className="mp-map-zoom-sep" aria-hidden="true" data-scope-jzwtrvud="" />
              <button type="button" id="mp-map-zoom-in" className="mp-map-ctrl-btn" aria-label={photosUi.zoomIn} data-scope-jzwtrvud="">+</button>
            </div>
            <button type="button" id="mp-map-compass" className="mp-map-compass" aria-label={photosUi.resetView} title={photosUi.resetView} data-scope-jzwtrvud="">
              <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden="true" data-scope-jzwtrvud="">
                <circle cx="18" cy="18" r="16.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" data-scope-jzwtrvud="" />
                <path d="M18 3.5L20.2 8.5H15.8L18 3.5Z" fill="#ff453a" data-scope-jzwtrvud="" />
                <text x="18" y="22.5" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" data-scope-jzwtrvud="">N</text>
              </svg>
            </button>
          </div>
        </div>

        
        {/* Empty bottom spacer: keeps the last row clear of the mobile dock. */}
        <div className="mp-footer" aria-hidden="true" data-scope-jzwtrvud="" />
      </section>
    </div>

    <script type="application/json" id="mp-map-data" dangerouslySetInnerHTML={{ __html: String(safeInlineJson(mapDestinations)) }} />
  </div>
</PhotosPage><PhotosIndexPageScript /></>
  );
}
