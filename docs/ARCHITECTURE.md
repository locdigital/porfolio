# Architecture

The portfolio is a Next.js 16 (App Router) site written in React 19, deployed to Vercel (Node 22). Run `pnpm build` from the repository root: it copies runtime vendor files, syncs photo timestamps and thumbnails, type-checks, and prerenders every page with `next build`.

## Repository layout

| Path | Responsibility |
| --- | --- |
| `src/app` | Routes. `layout.tsx` is the document (head tags, wallpaper, dock). `(workspace)` and `(photos)` are route groups whose layouts are the two host windows; each `page.tsx` is a thin wrapper around a page component. |
| `src/components/shell` | Window chrome and page wrappers: `WorkspacePage`, `PhotosPage`, `AppRoutePage`, `RouteEvents` (router ↔ DOM-script bridge), `ClientScripts`, the boot script. |
| `src/components/layout` | `SiteHead`: per-page SEO/OG/Twitter tags and the JSON-LD graph (React hoists them into `<head>`). |
| `src/components/pages`, `photos`, `writing`, `growth` | Page-level server components. Their scoped styles live next to them in `*.styles.css` (selectors scoped with `data-scope-*`), and their DOM behaviour in `*.script.client.ts`. |
| `src/components/desktop`, `dock` | Desktop shell, window manager, widgets and the Dock (client-only). |
| `src/components/apps` | Lazily opened floating apps (Spotify, Netflix, Notes, Nikon recipes); each imports its own CSS. |
| `src/components/ui`, `icons`, `dashboard`, `next` | Shared UI primitives, icon sets, workspace chrome, and small Next helpers (`A` link, `Html`, `InlineScript`). |
| `src/content` | Content collections (projects, photos, gear, writing; `growth` is reserved) with zod schemas in `config.ts`, loaded by `src/lib/collections.tsx`. |
| `src/data`, `src/i18n` | Curated datasets and UI copy. |
| `src/lib` | View models, SEO, Markdown rendering, asset resolution (R2 → UploadThing → local), navigation, caching and utilities. |
| `src/scripts` | Page-scoped DOM behaviour, re-bound on every navigation through `onPageLoad` (`app:page-load` events). |
| `src/styles` | Global tokens, Tailwind entry, window and page-transition styles. |
| `src/proxy.ts` | Markdown content negotiation and blocking of private scrape data. |
| `src/config` | Site constants (origins, R2, wallpaper, analytics IDs, cache headers). |
| `scripts` | Media tooling (optimise/migrate/thumbnails), vendor copy, audits and validators. |
| `data` | Build inputs: R2 and UploadThing media manifests, photo update timestamps. |
| `docs` | Operational guides; `docs/reports` and `docs/metrics` hold benchmark evidence. |

## Rendering and navigation

Every page is prerendered at build time (static or `generateStaticParams`). The only on-demand code is the 404 catch-all and `app/agent-content`, which serves a Markdown version of a page for `/<page>.md` or `Accept: text/markdown` requests (routed by `src/proxy.ts`).

Navigation is client-side: `next/link` (through `components/next/A`) and a document-level click handler in `RouteEvents` route every same-origin link without a reload. The root layout keeps the wallpaper and dock mounted; the group layout keeps the host window mounted, so only the page inside `#main-content` changes. After each navigation `RouteEvents` fires `app:before-swap`, `app:after-swap` and `app:page-load` so the DOM scripts can re-bind. Each page's blocks rise in with a staggered blur-up (`src/styles/page-transitions.css`).

The Dock and window manager render in the browser only (`next/dynamic` with `ssr: false`), because they depend on the URL, session storage and viewport. Each floating app is a dynamic import inside its own window boundary, and its CSS loads with that chunk.

The Photos map imports MapLibre only on activation; its stylesheet and worker are served from `/vendor/maplibre` (copied by `scripts/copy-vendor.mjs`). The command palette loads its UI and JSON index on intent. Google Tag Manager is queued immediately but fetched once the page is idle.

## Media and storage

Photos, covers and other heavy media are served from Cloudflare R2 (`https://assets.loc.digital`), indexed by `data/r2-assets.json`. Masters stay in `public/` for the tooling (see `docs/MEDIA_MANAGEMENT.md`). Instagram scrape exports in `public/instagram_workflowspace` (`post.txt`, CSV/JSON) are excluded from deploys (`.vercelignore`) and blocked by `src/proxy.ts`.

## Caching

Next.js content-hashes generated JavaScript and CSS (`/_next/static/*`, immutable). The three public JSON feeds get one hour of freshness and one day of stale revalidation (`next.config.ts`). The browser JSON helper caches successes for five minutes and falls back to the previous result on failure. Window preferences remain in browser storage.
