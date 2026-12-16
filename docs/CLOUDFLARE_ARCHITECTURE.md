# Cloudflare + Vercel Infrastructure Architecture (`loc.digital`)

## 1. Topology Overview

`loc.digital` uses a clean **split-origin architecture** that avoids double-proxying while combining Vercel's Next.js static edge delivery with Cloudflare's authoritative DNS, zero-egress R2 object storage, and Cloudflare CDN for immutable media.

```mermaid
flowchart TB
  User["Visitor / Search & AI Crawlers"]

  subgraph DNS["Cloudflare Authoritative DNS (loc.digital)"]
    ApexDNS["loc.digital (A: 216.198.79.1)\nDNS Only — Grey Cloud"]
    AssetsDNS["assets.loc.digital\nProxied — Orange Cloud (R2 Custom Domain)"]
    MailDNS["MX: mx1/mx2.spacemail.com\nTXT: SPF + spacemail._domainkey + _vercel"]
  end

  subgraph Vercel["Vercel Platform (Primary App Host)"]
    VFW["Vercel Firewall & Edge CDN"]
    Static["Prerendered Next.js HTML + /_next/static/* (immutable)\n+ /api/{photos,photos-widget,notes}.json (SWR)"]
    EdgeMD["Proxy (src/proxy.ts) -> /agent-content\n(*.md and Accept: text/markdown negotiation)"]
  end

  subgraph Cloudflare["Cloudflare Infrastructure"]
    CFCDN["Cloudflare Edge CDN\n(immutable caching for hashed objects)"]
    R2["Cloudflare R2 Bucket\nloc-digital-assets\n(480/768/1200/1920 WebP/AVIF + 320px thumb)"]
    CFAnalytics["Cloudflare Web Analytics\n(Optional deferred beacon.min.js)"]
    Turnstile["Cloudflare Turnstile\n(Ready server-side siteverify module)"]
  end

  subgraph Legacy["Legacy Fallback (Preserved Until Verified)"]
    UT["UploadThing CDN (65wv0vnolo.ufs.sh)"]
    Local["Local public/ Originals"]
  end

  User -->|DNS Lookup| DNS
  User -->|HTTPS App Requests| ApexDNS --> VFW
  VFW --> Static
  VFW --> EdgeMD
  User -->|HTTPS Media Requests| AssetsDNS --> CFCDN --> R2
  User -.->|Optional Deferred Beacon| CFAnalytics
  Static -.->|Fallback URLs| UT
  Static -.->|Fallback URLs| Local
```

---

## 2. Routing & Rendering Inventory

The site is a Next.js 16 App Router app (see `docs/ARCHITECTURE.md`):

- **Prerendered pages (all public routes, static or `generateStaticParams`):** `/`, `/about`, `/work`, `/work/[slug]`, `/services`, `/writing`, `/writing/[slug]`, `/writing/category/[category]`, `/growth`, `/growth/[slug]`, `/growth/automation`, `/growth/google-ads`, `/growth/meta-ads`, `/growth/metrics`, `/growth/tiktok-shop`, `/photos`, `/photos/[slug]`, `/gear`, `/privacy`, `/notes`, `/music/spotify`, `/entertainment/netflix`, plus a static 404.
- **Prerendered public JSON (`force-static` route handlers):**
  - `/api/photos.json` (full photo feed with EXIF/camera/story metadata)
  - `/api/photos-widget.json` (compact 320px thumbnail feed for the macOS Photos widget)
  - `/api/notes.json` (Notes app feed)
- **On-demand route:**
  - `src/app/agent-content/[[...path]]/route.ts` serves the Markdown version of a page. `src/proxy.ts` rewrites `/<page>.md` and `Accept: text/markdown` requests to it (`Vary: Accept`), and returns 404 for the private Instagram scrape exports.
- **Redirects (`next.config.ts`, permanent `308`):**
  - `/contact` -> `/about`
  - `/service` -> `/services`
  - `/experience` -> `/about`

---

## 3. Asset Resolution & Migration Pipeline

```mermaid
flowchart LR
  Originals["public/ Originals\n(Preserved Untouched)"] --> Audit["scripts/audit-assets.mjs"]
  Originals --> Optimize["scripts/optimize-assets.mjs\n(Sharp: 480, 768, 1200, 1920\nWebP + optional AVIF +\n320px thumb + 20px LQIP)"]
  Optimize --> Staging["_local/r2-staging/\n(gitignored, content-hashed)"]
  Staging --> Migrate["scripts/migrate-assets-to-r2.mjs\n(SigV4 PUT -> Public HEAD verify)"]
  Migrate --> R2["R2: loc-digital-assets\n(assets.loc.digital)"]
  Migrate --> Manifest["data/r2-assets.json\n(atomic write + backup)"]
  Manifest --> Resolver["src/lib/assets.ts\nR2 -> UploadThing -> Local"]
  Resolver --> NextBuild["next build & ResponsiveImage"]
```

### Resolution Precedence (`src/lib/assets.ts`)
1. **Verified Cloudflare R2 entry** in `data/r2-assets.json` (supports direct local paths and reverse lookup from UploadThing URLs).
2. **Legacy UploadThing entry** in `data/uploadthing-images.json` (`65wv0vnolo.ufs.sh`).
3. **Local static asset** under `public/`.

---

## 4. Security & Credential Boundaries

| Credential | Scope | Storage | Browser Exposure |
| :--- | :--- | :--- | :--- |
| `R2_ACCOUNT_ID` | Server / CLI scripts | `.env.local` / Vercel Server Env | **Never** |
| `R2_ACCESS_KEY_ID` | Scoped to `loc-digital-assets` | `.env.local` / Vercel Server Env | **Never** |
| `R2_SECRET_ACCESS_KEY` | Scoped to `loc-digital-assets` | `.env.local` / Vercel Server Env | **Never** |
| `TURNSTILE_SECRET_KEY` | Server API routes only | Vercel Server Env | **Never** |
| `UPLOADTHING_TOKEN` | Legacy CLI script only | `.env.local` | **Never** |
| `PUBLIC_ASSET_BASE_URL` | Public CDN origin (`https://assets.loc.digital`) | Build / Client safe | Yes (public URL) |
| `PUBLIC_CF_WEB_ANALYTICS_TOKEN` | Public Web Analytics site token | Build / Client safe | Yes (public beacon token) |
| `PUBLIC_TURNSTILE_SITE_KEY` | Public Turnstile widget key | Build / Client safe | Yes (public site key) |

- `src/lib/storage/r2.ts` and `src/lib/security/turnstile.ts` include explicit runtime guards rejecting browser execution (`typeof window !== "undefined"`).
- `scripts/migrate-assets-to-r2.mjs` installs sanitized exception handlers so signed SigV4 headers or tokens are never printed on failure.
- Zero external S3 SDK packages were added; SigV4 signing uses Node's built-in `node:crypto` + `fetch`.

---

## 5. Detected Redundancies & Audit Findings

1. **Unused dependencies in `package.json`:** `three` (`^0.185.1`) and `@types/three` (`^0.185.4`) have **0 imports** across `src/` and `scripts/` (noted for safe future cleanup; left untouched to avoid unintended lockfile churn during this infrastructure pass).
2. **Duplicate lockfile:** An untracked `package-lock.json` exists alongside the project's primary `pnpm-lock.yaml` (`pnpm-workspace.yaml` is active). Recommend removing the untracked `package-lock.json` after confirming team package manager preference.
3. **Unoptimized portrait image on `/about` (FIXED in this pass):** `public/images/about-photographer.png` (1.66 MB raw PNG) was served directly via `<img>`. Migrated to `<ResponsiveImage>` (`480, 768, 1024` WebP with `priority={true}`) for an immediate >85% image byte reduction on `/about`.
4. **Privacy page alignment:** check that `src/components/pages/PrivacyPage.tsx` describes Google Tag Manager (`GTM-KMGLHHMB`) and the optional Cloudflare Web Analytics beacon (both loaded from `src/app/layout.tsx`) before enabling Cloudflare Web Analytics in production.
