#!/usr/bin/env node
/**
 * Inline image grids for Writing articles.
 *
 *   pnpm writing:grids [--slug=a,b] [--dry-run]
 *
 * Reads data/writing-grids.json, downloads + optimises each image once
 * (public/images/writing/inline/<slug>/), renders the grid as static HTML and
 * places it in the article between marker comments:
 *
 *   <!-- grid:<id> -->  …generated…  <!-- /grid:<id> -->
 *
 * First run inserts the block right after the line that starts with `after`;
 * later runs replace the block in place, so the command is safe to repeat and
 * hand edits belong in the JSON, not in the generated HTML.
 *
 * Sources: "pexels:<id>" (public Pexels CDN, no API key) or a path under public/
 * such as "/assets/photos/sa-pa/DSC_7391.webp" (your own photos).
 *
 * Layouts: editorial · swiss · masonry · bento · journal · immersive
 * (styles: src/styles/article-grids.css)
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const ROOT = process.cwd();
const SPEC_PATH = path.join(ROOT, "data/writing-grids.json");
const WRITING_DIR = path.join(ROOT, "src/content/writing");
const OUTPUT_ROOT = path.join(ROOT, "public/images/writing/inline");
const PUBLIC_PREFIX = "/images/writing/inline";
const WIDTHS = [480, 800, 1200];
const MAX_BYTES = 150 * 1024;
const LAYOUTS = new Set(["editorial", "swiss", "masonry", "bento", "journal", "immersive"]);

const argv = process.argv.slice(2);
const DRY_RUN = argv.includes("--dry-run");
const slugArg = argv.find((arg) => arg.startsWith("--slug="))?.slice(7);
const slugFilter = slugArg ? slugArg.split(",").map((s) => s.trim()).filter(Boolean) : [];

// `sizes` per layout and slot: small tiles never download the 1200px file.
const SIZES = {
  editorial: (i) => (i === 0 ? "(min-width: 768px) 28rem, 66vw" : "(min-width: 768px) 14rem, 33vw"),
  swiss: () => "(min-width: 768px) 14rem, 33vw",
  masonry: () => "(min-width: 768px) 21rem, 50vw",
  bento: (i) => (i === 0 ? "(min-width: 768px) 21rem, 100vw" : "(min-width: 768px) 14rem, 50vw"),
  journal: () => "(min-width: 768px) 12rem, 40vw",
  immersive: (i) => (i === 0 ? "(min-width: 768px) 42rem, 100vw" : "(min-width: 768px) 20rem, 50vw"),
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchBuffer(url) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      await sleep(1000 * 2 ** attempt);
    }
  }
  throw new Error(`Download failed for ${url}: ${lastError.message}`);
}

function itemKey(source) {
  const pexels = /^pexels:(\d+)$/.exec(source);
  if (pexels) return `p${pexels[1]}`;
  return path.basename(source).replace(/\.[a-z0-9]+$/i, "").toLowerCase().replace(/[^a-z0-9-]+/g, "-");
}

async function loadSource(source) {
  const pexels = /^pexels:(\d+)$/.exec(source);
  if (pexels) {
    const id = pexels[1];
    return fetchBuffer(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2000`);
  }
  if (source.startsWith("/")) return readFile(path.join(ROOT, "public", source));
  throw new Error(`Unsupported source "${source}" (use pexels:<id> or a /public path)`);
}

async function encodeWebp(input, width) {
  let last;
  for (const quality of [80, 74, 68, 62, 56]) {
    // Bound the longest side, so portrait photos don't ship 1200×1800 files.
    last = await sharp(input).resize({ width, height: width, fit: "inside", withoutEnlargement: true }).webp({ quality, effort: 5, smartSubsample: true }).toBuffer({ resolveWithObject: true });
    if (last.data.length <= MAX_BYTES) break;
  }
  return last;
}

/** Optimise one image (once) and return its responsive attributes. */
async function prepareImage(slug, item) {
  const key = itemKey(item.source);
  const dir = path.join(OUTPUT_ROOT, slug);
  const fileFor = (width) => path.join(dir, `${key}-${width}.webp`);
  const srcFor = (width) => `${PUBLIC_PREFIX}/${slug}/${key}-${width}.webp`;

  const largest = WIDTHS[WIDTHS.length - 1];
  if (!WIDTHS.every((width) => existsSync(fileFor(width)))) {
    if (DRY_RUN) return { key, src: srcFor(largest), srcset: "", width: 1200, height: 800, planned: true };
    const master = await sharp(await loadSource(item.source), { failOn: "none" })
      .rotate()
      .modulate({ saturation: item.source.startsWith("pexels:") ? 0.92 : 1 })
      .png()
      .toBuffer();
    await mkdir(dir, { recursive: true });
    for (const width of WIDTHS) {
      const { data } = await encodeWebp(master, width);
      await writeFile(fileFor(width), data);
    }
  }
  const metas = await Promise.all(WIDTHS.map((w) => sharp(fileFor(w)).metadata()));
  const { width, height } = metas[metas.length - 1];
  // Descriptors use each file's real width (smaller than the bucket for portrait photos).
  const seen = new Set();
  const srcset = WIDTHS.map((w, i) => [srcFor(w), metas[i].width])
    .filter(([, actual]) => !seen.has(actual) && seen.add(actual))
    .map(([src, actual]) => `${src} ${actual}w`)
    .join(", ");
  return { key, src: srcFor(largest), srcset, width, height };
}

// ---------------------------------------------------------------------------
// Rendering (no blank lines: a blank line would end the Markdown HTML block)
// ---------------------------------------------------------------------------

function imgTag(image, alt, sizes, position) {
  // Cells are cropped with object-fit: cover; `position` (e.g. "85% 50%") keeps the subject in frame.
  const style = position ? ` style="object-position: ${escapeHtml(position)}"` : "";
  return `<img src="${image.src}" srcset="${image.srcset}" sizes="${sizes}" width="${image.width}" height="${image.height}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"${style}>`;
}

const ratioOf = (image) => image.width / image.height;
const flex = (grow) => ` style="flex: ${grow.toFixed(4)} 1 0%"`;

/**
 * Split images into contiguous rows whose combined aspect ratio is close to
 * `target` (≈ column width / desired row height). Never leaves a single image
 * alone on a row when it can be avoided. n ≤ 8, so every split is tried.
 */
export function partitionRows(ratios, target) {
  const n = ratios.length;
  if (n <= 1) return [ratios.map((_, i) => i)];
  let best = null;
  for (let mask = 0; mask < 1 << (n - 1); mask += 1) {
    const rows = [[0]];
    for (let i = 1; i < n; i += 1) {
      if (mask & (1 << (i - 1))) rows.push([i]);
      else rows[rows.length - 1].push(i);
    }
    let score = 0;
    for (const row of rows) {
      const sum = row.reduce((total, i) => total + ratios[i], 0);
      score += (Math.log(sum / target)) ** 2;
      if (row.length === 1) score += 4;
    }
    if (!best || score < best.score) best = { rows, score };
  }
  return best.rows;
}

/**
 * Justified rows: each item's flex-grow is its aspect ratio, so every image in a
 * row gets the same height at any container width, with no cropping.
 */
function renderRow(indices, images, render) {
  const cells = indices.map((i) => `<div class="ag-item"${flex(ratioOf(images[i]))}>${render(i)}</div>`);
  return `<div class="ag-row">${cells.join("")}</div>`;
}

/**
 * Editorial: lead image beside a stack of the others. Widths are solved so the
 * stack is exactly as tall as the lead at the reference column width (672px,
 * 10px gaps); at other widths the lead absorbs the few-pixel difference.
 */
function editorialWidths(leadRatio, stackRatios, width = 672, gap = 10) {
  const stackInverse = stackRatios.reduce((total, r) => total + 1 / r, 0);
  const stackGaps = gap * (stackRatios.length - 1);
  // wLead / leadRatio = wStack * stackInverse + stackGaps ;  wLead + wStack = width - gap
  const wStack = (width - gap - leadRatio * stackGaps) / (leadRatio * stackInverse + 1);
  return { lead: width - gap - wStack, stack: wStack };
}

function renderGrid(grid, images) {
  const sizes = SIZES[grid.layout];
  const count = grid.items.length;
  const items = grid.items;
  const lines = [`<figure class="ag ag--${grid.layout}" data-count="${count}" data-grid="${grid.id}">`];
  const media = (i) => `<div class="ag-media">${imgTag(images[i], items[i].alt, sizes(i), items[i].position)}</div>`;
  const label = (i) => {
    const text = items[i].title ?? items[i].note;
    return text ? `<span class="ag-label">${escapeHtml(text)}</span>` : "";
  };
  const ratios = images.map(ratioOf);

  if (grid.layout === "immersive") {
    lines.push(`<div class="ag-hero">${media(0)}<div class="ag-hero-text">${grid.kicker ? `<span class="ag-kicker">${escapeHtml(grid.kicker)}</span>` : ""}${grid.title ? `<span class="ag-headline">${escapeHtml(grid.title)}</span>` : ""}</div></div>`);
    if (count > 1) {
      const rest = items.slice(1).map((_, i) => i + 1);
      lines.push(renderRow(rest, images, (i) => `${media(i)}${items[i].note ? `<p class="ag-note">${escapeHtml(items[i].note)}</p>` : ""}`));
    }
  } else if (grid.layout === "journal") {
    lines.push(`<div class="ag-items">`);
    items.forEach((item, i) => {
      const number = String(i + 1).padStart(2, "0");
      lines.push(`<div class="ag-item">${media(i)}<div class="ag-text"><span class="ag-index">No. ${number}</span>${item.title ? `<span class="ag-title">${escapeHtml(item.title)}</span>` : ""}${item.note ? `<span class="ag-note">${escapeHtml(item.note)}</span>` : ""}</div></div>`);
    });
    lines.push(`</div>`);
  } else if (grid.layout === "swiss") {
    lines.push(renderRow(items.map((_, i) => i), images, (i) => {
      const item = items[i];
      return `<span class="ag-index">${String(i + 1).padStart(2, "0")}</span>${media(i)}${item.title ? `<span class="ag-title">${escapeHtml(item.title)}</span>` : ""}${item.note ? `<span class="ag-note">${escapeHtml(item.note)}</span>` : ""}`;
    }));
  } else if (grid.layout === "editorial" && count >= 2) {
    const widths = editorialWidths(ratios[0], ratios.slice(1));
    const stack = items.slice(1).map((_, i) => `<div class="ag-item">${media(i + 1)}</div>`).join("");
    lines.push(`<div class="ag-row ag-row--editorial"><div class="ag-item ag-lead"${flex(widths.lead)}>${media(0)}</div><div class="ag-stack"${flex(widths.stack)}>${stack}</div></div>`);
  } else {
    // bento: lead on its own row, the rest justified; masonry: everything justified.
    const lead = grid.layout === "bento" ? [[0]] : [];
    const restIdx = items.map((_, i) => i).slice(lead.length);
    const target = grid.layout === "bento" ? 2.4 : 2.8;
    const rows = [...lead, ...partitionRows(restIdx.map((i) => ratios[i]), target).map((row) => row.map((j) => restIdx[j]))];
    for (const row of rows) lines.push(renderRow(row, images, (i) => `${media(i)}${label(i)}`));
  }

  if (grid.caption) lines.push(`<figcaption class="ag-caption">${escapeHtml(grid.caption)}</figcaption>`);
  lines.push(`</figure>`);
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Placement
// ---------------------------------------------------------------------------

function placeBlock(markdown, grid, html) {
  const start = `<!-- grid:${grid.id} -->`;
  const end = `<!-- /grid:${grid.id} -->`;
  const block = `${start}\n${html}\n${end}`;

  const startIndex = markdown.indexOf(start);
  if (startIndex >= 0) {
    const endIndex = markdown.indexOf(end, startIndex);
    if (endIndex < 0) throw new Error(`${grid.id}: found ${start} without ${end}`);
    return markdown.slice(0, startIndex) + block + markdown.slice(endIndex + end.length);
  }

  const lines = markdown.split("\n");
  const anchor = lines.findIndex((line) => line.trimStart().startsWith(grid.after));
  if (anchor < 0) throw new Error(`${grid.id}: no line starts with "${grid.after}"`);
  // Insert after the paragraph/list the anchor line belongs to.
  let insertAt = anchor + 1;
  while (insertAt < lines.length && lines[insertAt].trim() !== "" && !/^(- |\d+\. )/.test(lines[insertAt].trim())) insertAt += 1;
  lines.splice(insertAt, 0, "", block, "");
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

async function main() {
  const spec = JSON.parse(await readFile(SPEC_PATH, "utf8"));
  const grids = (spec.grids ?? []).filter((grid) => slugFilter.length === 0 || slugFilter.includes(grid.slug));
  const bySlug = new Map();
  for (const grid of grids) {
    if (!LAYOUTS.has(grid.layout)) throw new Error(`${grid.id}: unknown layout "${grid.layout}"`);
    if (!bySlug.has(grid.slug)) bySlug.set(grid.slug, []);
    bySlug.get(grid.slug).push(grid);
  }

  let downloaded = 0;
  for (const [slug, slugGrids] of bySlug) {
    const file = path.join(WRITING_DIR, `${slug}.md`);
    let markdown = await readFile(file, "utf8");
    for (const grid of slugGrids) {
      const images = [];
      for (const item of grid.items) {
        const existed = WIDTHS.every((w) => existsSync(path.join(OUTPUT_ROOT, slug, `${itemKey(item.source)}-${w}.webp`)));
        images.push(await prepareImage(slug, item));
        if (!existed) downloaded += 1;
      }
      markdown = placeBlock(markdown, grid, renderGrid(grid, images));
      console.log(`  ${slug.padEnd(28)} ${grid.layout.padEnd(10)} ${grid.items.length} images`);
    }
    if (!DRY_RUN) await writeFile(file, markdown);
  }
  console.log(`${DRY_RUN ? "Planned" : "Done"}: ${grids.length} grids, ${downloaded} new images${DRY_RUN ? " (dry run, nothing written)" : ""}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`[writing-grids] ${error.message}`);
    process.exit(1);
  });
}
