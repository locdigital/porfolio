#!/usr/bin/env node
/**
 * Pexels auto-thumbnails for the Writing section.
 *
 *   pnpm thumbnails:sync      [--slug=a,b] [--dry-run]        generate missing thumbnails (batch migration)
 *   pnpm thumbnails:refresh    --slug=a,b | --all [--dry-run] pick a new photo for unlocked Pexels thumbnails
 *   pnpm thumbnails:preview   [--slug=a,b] [--limit=5]        show queries + ranked candidates, writes nothing
 *   node scripts/thumbnails.mjs lock|unlock --slug=a          freeze / unfreeze a selected thumbnail
 *   node scripts/thumbnails.mjs fallback                      (re)create the local fallback image
 *
 * Flags:
 *   --never-fail   exit 0 on any error (used by predev/prebuild so Pexels can never break a build)
 *
 * Persistent outputs (commit these):
 *   data/writing-thumbnails.json            metadata per article
 *   public/images/writing/auto/*.webp       optimised responsive variants up to 2560px + fallback.webp
 * Disposable cache (git-ignored):
 *   .cache/pexels/                          API responses + last-run summary
 *
 * Articles with a frontmatter `coverImage` are manual and never touched.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { createPexelsClient, masterImageUrl, PexelsError } from "./lib/pexels-client.mjs";
import {
  buildAltText,
  buildSearchQueries,
  classifyArticle,
  parseFrontmatter,
  rankCandidates,
  THUMBNAIL_RATIO,
  THUMBNAIL_WIDTHS,
  tokenize,
  variantFileName,
} from "./lib/thumbnail-core.mjs";

const ROOT = process.cwd();
const WRITING_DIR = path.join(ROOT, "src/content/writing");
const PHOTOS_DIR = path.join(ROOT, "src/content/photos");
const MANIFEST_PATH = path.join(ROOT, "data/writing-thumbnails.json");
const OUTPUT_DIR = path.join(ROOT, "public/images/writing/auto");
const PUBLIC_PREFIX = "/images/writing/auto";
const FALLBACK_FILE = "fallback.webp";
const LAST_RUN_PATH = path.join(ROOT, ".cache/pexels/last-run.json");
const MAX_BYTES = 150 * 1024;
/** Below this the best candidate is off-brand (corporate stock, portrait, text overlay…): use the fallback instead. */
const MIN_SCORE = 0;

for (const envFile of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(path.join(ROOT, envFile));
  } catch {
    // Optional.
  }
}

// ---------------------------------------------------------------------------
// CLI args
// ---------------------------------------------------------------------------

const argv = process.argv.slice(2);
const command = argv.find((arg) => !arg.startsWith("-")) ?? "sync";
const flag = (name) => argv.includes(`--${name}`);
function option(name) {
  const inline = argv.find((arg) => arg.startsWith(`--${name}=`));
  if (inline) return inline.slice(name.length + 3);
  const index = argv.indexOf(`--${name}`);
  return index >= 0 && argv[index + 1] && !argv[index + 1].startsWith("-") ? argv[index + 1] : undefined;
}
const slugFilter = (option("slug") ?? "")
  .split(",")
  .map((slug) => slug.trim())
  .filter(Boolean);
const DRY_RUN = flag("dry-run");
const NEVER_FAIL = flag("never-fail");
const QUIET = flag("quiet");
const REBUILD = flag("rebuild");
const IS_CI = Boolean(process.env.CI || process.env.VERCEL);

const log = (...args) => {
  if (!QUIET) console.log(...args);
};

// ---------------------------------------------------------------------------
// Data loading
// ---------------------------------------------------------------------------

async function loadArticles() {
  const files = (await readdir(WRITING_DIR)).filter((file) => /\.mdx?$/.test(file)).sort();
  return Promise.all(
    files.map(async (file) => {
      const { data, body } = parseFrontmatter(await readFile(path.join(WRITING_DIR, file), "utf8"));
      const slug = typeof data.slug === "string" && data.slug ? data.slug : file.replace(/\.mdx?$/, "");
      return {
        slug,
        file: path.join("src/content/writing", file),
        title: String(data.title ?? slug),
        description: String(data.description ?? ""),
        category: String(data.category ?? ""),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        draft: data.draft === true,
        coverImage: data.coverImage && typeof data.coverImage === "object" && data.coverImage.src ? data.coverImage : null,
        thumbnail: normaliseThumbnailHints(data.thumbnail),
        body,
      };
    }),
  );
}

/** Accept `thumbnail.pexelsUrl` (a pasted pexels.com/photo/...-<id>/ link) as an alias for `pexelsId`. */
function normaliseThumbnailHints(raw) {
  const hints = raw && typeof raw === "object" ? { ...raw } : {};
  if (!hints.pexelsId && typeof hints.pexelsUrl === "string") {
    const id = Number(/(\d+)\/?(?:[?#].*)?$/.exec(hints.pexelsUrl.trim())?.[1]);
    if (id) hints.pexelsId = id;
  }
  return hints;
}

const deaccent = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, (c) => (c === "đ" ? "d" : "D"));

async function loadDestinations() {
  try {
    const files = (await readdir(PHOTOS_DIR)).filter((file) => file.endsWith(".json"));
    const destinations = [];
    for (const file of files) {
      const data = JSON.parse(await readFile(path.join(PHOTOS_DIR, file), "utf8"));
      const primary = deaccent(String(data.location ?? data.name ?? "").split("/")[0].trim());
      if (!primary) continue;
      const names = new Set([
        file.replace(/\.json$/, "").replace(/-/g, " "),
        ...String(data.location ?? "").split("/"),
        ...String(data.name ?? "").split("/"),
        data.city,
        ...(data.alternateNames ?? []),
      ].filter(Boolean).map((name) => deaccent(name).trim()));
      destinations.push({ label: primary, country: data.country, names: [...names] });
    }
    return destinations;
  } catch {
    return [];
  }
}

async function loadManifest() {
  try {
    const raw = JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
    return { version: 1, thumbnails: {}, ...raw };
  } catch {
    return { version: 1, thumbnails: {} };
  }
}

async function saveManifest(manifest) {
  const sorted = Object.fromEntries(Object.entries(manifest.thumbnails).sort(([a], [b]) => a.localeCompare(b)));
  await mkdir(path.dirname(MANIFEST_PATH), { recursive: true });
  await writeFile(MANIFEST_PATH, `${JSON.stringify({ version: 1, thumbnails: sorted }, null, 2)}\n`);
}

const variantPath = (src) => path.join(ROOT, "public", src);
const entryFilesExist = (entry) => Boolean(entry?.variants?.length) && entry.variants.every((variant) => existsSync(variantPath(variant.src)));

// ---------------------------------------------------------------------------
// Image processing
// ---------------------------------------------------------------------------

/** Encode WebP, stepping quality down until the file fits the byte budget. */
async function encodeWebp(pipelineFactory, maxBytes = MAX_BYTES) {
  let last;
  for (const quality of [80, 74, 68, 62, 56, 50]) {
    last = await pipelineFactory().webp({ quality, effort: 5, smartSubsample: true }).toBuffer({ resolveWithObject: true });
    if (last.data.length <= maxBytes) return { ...last, quality };
  }
  return { ...last, quality: 50 };
}

/**
 * Keep the photographer's full frame (no crop): every layout crops for itself in CSS
 * (archive cards use a 16:9 box with object-fit: cover, the article page shows the
 * whole image). Apply a restrained editorial grade, then derive every width from the
 * same graded master so all variants are identical apart from size.
 */
async function buildVariants(master, slug, photoId) {
  const longEdge = Math.max(...THUMBNAIL_WIDTHS);
  const hero = await sharp(master, { failOn: "none" })
    .rotate()
    .resize(longEdge, longEdge, { fit: "inside" })
    .modulate({ saturation: 0.9 })
    .linear(1.03, -3)
    .png()
    .toBuffer();
  const { width: masterWidth, height: masterHeight } = await sharp(hero).metadata();

  await mkdir(OUTPUT_DIR, { recursive: true });
  const variants = [];
  const widths = [...THUMBNAIL_WIDTHS.filter((width) => width < masterWidth), masterWidth];
  for (const width of widths) {
    const height = Math.round((width * masterHeight) / masterWidth);
    const encoded = width === masterWidth
      ? { data: await sharp(hero).webp({ quality: 90, effort: 5, smartSubsample: true }).toBuffer(), quality: 90 }
      : await encodeWebp(() => sharp(hero).resize(width, height));
    const fileName = variantFileName(slug, photoId, width);
    await writeFile(path.join(OUTPUT_DIR, fileName), encoded.data);
    variants.push({ width, height, src: `${PUBLIC_PREFIX}/${fileName}`, bytes: encoded.data.length, quality: encoded.quality });
  }
  return variants;
}

/** Size and average colour from the image itself (for photos fetched without the API). */
async function describeMaster(master) {
  const image = sharp(master, { failOn: "none" });
  const [{ width, height }, { dominant }] = await Promise.all([image.metadata(), image.stats()]);
  const hex = `#${[dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
  return { width, height, avg_color: hex };
}

async function removeVariants(entry) {
  for (const variant of entry?.variants ?? []) {
    await rm(variantPath(variant.src), { force: true });
  }
}

async function ensureFallback({ force = false } = {}) {
  const target = path.join(OUTPUT_DIR, FALLBACK_FILE);
  if (!force && existsSync(target)) return false;
  const [width, height] = [1200, Math.round(1200 / THUMBNAIL_RATIO)];
  // Neutral, paper-toned gradient with a soft horizon line: quiet enough for any article.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e9e6df"/><stop offset="0.62" stop-color="#d8d4cb"/><stop offset="1" stop-color="#c3beb3"/>
      </linearGradient>
      <radialGradient id="v" cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect y="${Math.round(height * 0.62)}" width="100%" height="1.5" fill="#a9a397" opacity="0.55"/>
    <rect width="100%" height="100%" fill="url(#v)"/>
  </svg>`;
  await mkdir(OUTPUT_DIR, { recursive: true });
  const { data } = await encodeWebp(() => sharp(Buffer.from(svg)));
  await writeFile(target, data);
  return true;
}

// ---------------------------------------------------------------------------
// Selection
// ---------------------------------------------------------------------------

/**
 * A manually chosen Pexels photo can be fetched without the API: the image is on the
 * public CDN by id. Metadata the API would provide (photographer, alt) comes from
 * optional frontmatter hints instead; dimensions and colour are read from the file.
 */
function pinnedPhotoWithoutApi(id, article) {
  const hints = article.thumbnail ?? {};
  return {
    id,
    url: typeof hints.pexelsUrl === "string" ? hints.pexelsUrl : `https://www.pexels.com/photo/${id}/`,
    src: { original: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg` },
    alt: typeof hints.alt === "string" ? hints.alt : "",
    photographer: typeof hints.photographer === "string" ? hints.photographer : null,
    photographer_url: typeof hints.photographerUrl === "string" ? hints.photographerUrl : null,
    photographer_id: null,
    avg_color: null,
    width: null,
    height: null,
    fromCdn: true,
  };
}

async function findCandidates(client, article, destinations, { manifest, excludeExtra = [] }) {
  const plan = buildSearchQueries(article, { destinations });
  const usedIds = new Set(
    Object.entries(manifest.thumbnails)
      .filter(([slug]) => slug !== article.slug)
      .map(([, entry]) => entry.pexelsId),
  );
  for (const id of excludeExtra) usedIds.add(id);
  const usedPhotographers = new Set(
    Object.entries(manifest.thumbnails)
      .filter(([slug]) => slug !== article.slug)
      .map(([, entry]) => entry.photographerId)
      .filter(Boolean),
  );

  const raw = [];
  const errors = [];
  const pinnedId = Number(article.thumbnail?.pexelsId) || null;
  if (pinnedId) {
    const photo = client.hasKey ? await client.getPhoto(pinnedId) : pinnedPhotoWithoutApi(pinnedId, article);
    raw.push({ photo, query: `pexelsId:${pinnedId}`, queryIndex: 0, rank: 0 });
    // A manual pick is honoured even if another article already uses it.
    usedIds.delete(pinnedId);
  } else {
    for (const [queryIndex, query] of plan.queries.entries()) {
      try {
        const result = await client.search(query);
        result.photos.forEach((photo, rank) => raw.push({ photo, query, queryIndex, rank }));
      } catch (error) {
        errors.push(`${query}: ${error.message}`);
        if (error instanceof PexelsError && error.status === 401) throw error;
      }
    }
  }
  if (raw.length === 0 && errors.length) throw new PexelsError(`All searches failed (${errors.join("; ")})`, { retryable: true });

  const contextTokens = [
    ...tokenize(`${article.title} ${article.description} ${article.tags.join(" ")}`),
    ...plan.concepts.flatMap((concept) => concept.hits),
  ];
  // A manual pick is taken as-is: no ranking, no score threshold.
  if (pinnedId) return { plan, ranked: raw.map((candidate) => ({ ...candidate, score: 100, reasons: ["manual pick"] })), errors };
  const ranked = rankCandidates(raw, { queries: plan.queries, contextTokens, excludeIds: usedIds, usedPhotographers });
  return { plan, ranked, errors };
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function selectArticles(articles) {
  if (slugFilter.length === 0) return articles;
  const unknown = slugFilter.filter((slug) => !articles.some((article) => article.slug === slug));
  if (unknown.length) throw new Error(`Unknown article slug(s): ${unknown.join(", ")}`);
  return articles.filter((article) => slugFilter.includes(article.slug));
}

function printSummary(rows) {
  if (QUIET && rows.every((row) => row.action === "skip")) return;
  const width = Math.max(...rows.map((row) => row.slug.length), 4);
  console.log("\nThumbnail summary");
  for (const row of rows) {
    const detail = row.photo ? `#${row.photo}${row.photographer ? ` by ${row.photographer}` : ""} · "${row.query}"` : row.error ?? "";
    console.log(`  ${row.slug.padEnd(width)}  ${row.action.padEnd(9)} ${row.reason}${detail ? ` — ${detail}` : ""}`);
  }
  const count = (action) => rows.filter((row) => row.action === action).length;
  console.log(`  ${count("generated")} generated · ${count("planned")} planned · ${count("skip")} skipped · ${count("failed")} failed · ${count("fallback")} fallback\n`);
}

async function runSync({ refresh = false } = {}) {
  const allArticles = await loadArticles();
  const articles = selectArticles(allArticles);
  const destinations = await loadDestinations();
  const manifest = await loadManifest();
  const client = createPexelsClient({ logger: QUIET ? { warn() {} } : console });
  const rows = [];

  if (!DRY_RUN && (await ensureFallback())) log(`Created ${PUBLIC_PREFIX}/${FALLBACK_FILE}`);

  // Forget thumbnails for articles that no longer exist (keeps the manifest honest, files stay until refresh).
  const knownSlugs = new Set(allArticles.map((article) => article.slug));
  for (const slug of Object.keys(manifest.thumbnails)) {
    if (!knownSlugs.has(slug)) log(`Note: ${slug} is in the manifest but has no article.`);
  }

  for (const article of articles) {
    const entry = manifest.thumbnails[article.slug];
    const decision = classifyArticle(article, entry, { filesExist: entryFilesExist(entry), refresh });
    if (decision.action === "skip") {
      rows.push({ slug: article.slug, action: "skip", reason: decision.reason });
      continue;
    }
    if (!client.hasKey && !article.thumbnail?.pexelsId) {
      rows.push({ slug: article.slug, action: "fallback", reason: decision.reason, error: "PEXELS_API_KEY not set — set thumbnail.pexelsUrl or the fallback image will render" });
      continue;
    }

    try {
      const exclude = refresh && entry && !article.thumbnail?.pexelsId ? [entry.pexelsId] : [];
      const { plan, ranked } = await findCandidates(client, article, destinations, { manifest, excludeExtra: exclude });
      const pick = ranked.find((candidate) => candidate.score > MIN_SCORE);
      if (!pick) {
        rows.push(entry
          ? { slug: article.slug, action: "skip", reason: "no better candidate — kept current photo" }
          : { slug: article.slug, action: "fallback", reason: decision.reason, error: "no suitable candidates" });
        continue;
      }
      const { photo } = pick;
      if (DRY_RUN) {
        rows.push({ slug: article.slug, action: "planned", reason: decision.reason, photo: photo.id, photographer: photo.photographer, query: pick.query });
        continue;
      }

      let variants;
      if (!REBUILD && entry?.pexelsId === photo.id && entryFilesExist(entry)) {
        variants = entry.variants; // Same photo, assets present: never download again.
      } else {
        const sourceUrl = masterImageUrl(photo, Math.max(...THUMBNAIL_WIDTHS));
        const master = await client.download(sourceUrl);
        variants = await buildVariants(master, article.slug, photo.id);
        if (photo.fromCdn) Object.assign(photo, await describeMaster(master));
        if (entry) {
          // Drop files from the previous selection that the new variants didn't overwrite.
          const kept = new Set(variants.map((variant) => variant.src));
          await removeVariants({ variants: entry.variants.filter((variant) => !kept.has(variant.src)) });
        }
      }

      const hero = variants[variants.length - 1];
      manifest.thumbnails[article.slug] = {
        slug: article.slug,
        pexelsId: photo.id,
        photoUrl: photo.url,
        sourceUrl: masterImageUrl(photo, Math.max(...THUMBNAIL_WIDTHS)),
        src: hero.src,
        width: hero.width,
        height: hero.height,
        variants,
        alt: buildAltText(photo, article),
        avgColor: photo.avg_color ?? null,
        objectPosition: "50% 50%",
        originalWidth: photo.width,
        originalHeight: photo.height,
        photographer: photo.photographer,
        photographerUrl: photo.photographer_url,
        photographerId: photo.photographer_id ?? null,
        query: pick.query,
        queries: plan.queries,
        score: pick.score,
        generatedAt: new Date().toISOString(),
        locked: Boolean(entry?.locked || article.thumbnail?.locked),
      };
      await saveManifest(manifest);
      rows.push({ slug: article.slug, action: "generated", reason: decision.reason, photo: photo.id, photographer: photo.photographer, query: pick.query });
    } catch (error) {
      rows.push({ slug: article.slug, action: "failed", reason: decision.reason, error: error.message });
      if (error instanceof PexelsError && error.status === 401) {
        console.warn("[thumbnails] Pexels rejected the API key — stopping.");
        break;
      }
    }
  }

  printSummary(rows);
  if (IS_CI && rows.some((row) => row.action === "generated")) {
    console.warn("[thumbnails] Thumbnails were generated during CI. They only live in this deployment —");
    console.warn("             run `pnpm thumbnails:sync` locally and commit data/writing-thumbnails.json + public/images/writing/auto/.");
  }
  if (client.rateLimit) log(`Pexels quota remaining this hour: ${client.rateLimit.remaining}/${client.rateLimit.limit}`);
  await mkdir(path.dirname(LAST_RUN_PATH), { recursive: true });
  await writeFile(LAST_RUN_PATH, JSON.stringify({ command, dryRun: DRY_RUN, at: new Date().toISOString(), rows }, null, 2));
  return rows;
}

async function runPreview() {
  const articles = selectArticles(await loadArticles()).filter((article) => !article.draft);
  const destinations = await loadDestinations();
  const manifest = await loadManifest();
  const client = createPexelsClient();
  const limit = Number(option("limit")) || 5;

  for (const article of articles) {
    const entry = manifest.thumbnails[article.slug];
    const state = article.coverImage ? "manual coverImage" : entry ? `pexels #${entry.pexelsId}${entry.locked ? " (locked)" : ""}` : "none";
    console.log(`\n■ ${article.slug} — ${article.title}`);
    console.log(`  current: ${state}`);
    if (!client.hasKey) {
      const plan = buildSearchQueries(article, { destinations });
      console.log(`  concepts: ${plan.concepts.map((c) => `${c.id}(${c.score})`).join(", ") || "—"}`);
      if (plan.destinations.length) console.log(`  places:   ${plan.destinations.join(", ")}`);
      console.log(`  queries:  ${plan.queries.map((q) => `"${q}"`).join(", ")}`);
      continue;
    }
    try {
      const { plan, ranked } = await findCandidates(client, article, destinations, { manifest });
      console.log(`  concepts: ${plan.concepts.map((c) => `${c.id}(${c.score})`).join(", ") || "—"}`);
      if (plan.destinations.length) console.log(`  places:   ${plan.destinations.join(", ")}`);
      console.log(`  queries:  ${plan.queries.map((q) => `"${q}"`).join(", ")}`);
      for (const [index, candidate] of ranked.slice(0, limit).entries()) {
        const { photo } = candidate;
        console.log(`  ${index === 0 ? "→" : " "} ${String(candidate.score).padStart(6)}  #${photo.id}  ${photo.photographer} · ${photo.width}×${photo.height} · ${photo.avg_color}`);
        console.log(`           ${photo.alt || "(no alt)"} — ${photo.url}${candidate.reasons.length ? `  [${candidate.reasons.join("; ")}]` : ""}`);
      }
    } catch (error) {
      console.log(`  error: ${error.message}`);
    }
  }
  if (!client.hasKey) console.log("\n(PEXELS_API_KEY not set — showing generated queries only.)");
}

async function runLock(locked) {
  if (slugFilter.length === 0) throw new Error(`${command} needs --slug=<slug>`);
  const manifest = await loadManifest();
  for (const slug of slugFilter) {
    const entry = manifest.thumbnails[slug];
    if (!entry) {
      console.log(`  ${slug}: no Pexels thumbnail to ${command}`);
      continue;
    }
    entry.locked = locked;
    console.log(`  ${slug}: ${locked ? "locked" : "unlocked"} (#${entry.pexelsId})`);
  }
  if (!DRY_RUN) await saveManifest(manifest);
}

async function main() {
  switch (command) {
    case "sync":
      await runSync();
      break;
    case "refresh":
      if (slugFilter.length === 0 && !flag("all")) throw new Error("refresh needs --slug=<slug>[,<slug>] or --all");
      await runSync({ refresh: true });
      break;
    case "preview":
      await runPreview();
      break;
    case "lock":
    case "unlock":
      await runLock(command === "lock");
      break;
    case "fallback":
      await ensureFallback({ force: true });
      log(`Wrote ${PUBLIC_PREFIX}/${FALLBACK_FILE}`);
      break;
    default:
      throw new Error(`Unknown command "${command}". Use sync, refresh, preview, lock, unlock or fallback.`);
  }
}

main().catch((error) => {
  console.error(`[thumbnails] ${error.message}`);
  process.exit(NEVER_FAIL ? 0 : 1);
});
