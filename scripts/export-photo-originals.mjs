#!/usr/bin/env node
/**
 * Export full-resolution masters into web-sized photos for public/.
 *
 * Full/RAW exports stay in _local/photo-originals/ (gitignored, never deployed).
 * public/assets/photos/<album>/ only holds the web copy: long edge 2560px, WebP,
 * sRGB, metadata stripped (no GPS or camera serials), named <album>-NN.webp.
 *
 *   pnpm photos:export -- "_local/photo-originals/My tho/DSC_2547.jpg" [more files or folders]
 *   pnpm photos:export -- "_local/photo-originals/My tho" --album=my-tho --dry-run
 *
 * Flags:
 *   --album=<slug>   target album (default: the source folder name, slugified)
 *   --max=<px>       long edge in px (default 2560, the largest variant the site serves)
 *   --quality=<n>    WebP quality (default 82)
 *   --dry-run        print what would be written, write nothing
 *
 * Only the files you name are exported, numbered after the album's highest <album>-NN,
 * so photos that are already published are never duplicated or overwritten.
 * Afterwards: add the printed entries to src/content/photos/<album>.json, then run
 * `pnpm run assets:optimize -- --avif` and `pnpm run assets:migrate:r2`.
 */
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const PHOTOS_DIR = path.join(ROOT, "public/assets/photos");
const IMAGE_EXT = /\.(jpe?g|png|tiff?|webp|avif|heic|heif)$/i;

const args = process.argv.slice(2);
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const dryRun = args.includes("--dry-run");
const maxEdge = Number(flag("max") ?? 2560);
const quality = Number(flag("quality") ?? 82);
const inputs = args.filter((a) => !a.startsWith("--"));

if (inputs.length === 0) {
  console.log('Usage: pnpm photos:export -- "<file or folder in _local/photo-originals>" [--album=slug] [--dry-run]');
  process.exit(1);
}
if (!Number.isFinite(maxEdge) || maxEdge < 320) throw new Error("--max must be a number of pixels >= 320");
if (!Number.isFinite(quality) || quality < 1 || quality > 100) throw new Error("--quality must be 1-100");

function slugify(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function collect(input) {
  const full = path.resolve(input);
  const info = await stat(full);
  if (info.isFile()) return IMAGE_EXT.test(full) ? [full] : [];
  const names = (await readdir(full)).filter((n) => IMAGE_EXT.test(n)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return names.map((n) => path.join(full, n));
}

async function nextNumber(album) {
  const dir = path.join(PHOTOS_DIR, album);
  const names = await readdir(dir).catch(() => []);
  const pattern = new RegExp(`^${album}-(\\d+)\\.webp$`);
  return names.reduce((max, n) => Math.max(max, Number(n.match(pattern)?.[1] ?? 0)), 0) + 1;
}

const counters = new Map();
const entries = [];

for (const input of inputs) {
  for (const source of await collect(input)) {
    const album = flag("album") ? slugify(flag("album")) : slugify(path.basename(path.dirname(source)));
    if (!album) throw new Error(`Cannot tell the album for ${source}; pass --album=<slug>`);
    if (!counters.has(album)) counters.set(album, await nextNumber(album));
    const n = counters.get(album);
    counters.set(album, n + 1);

    const name = `${album}-${String(n).padStart(2, "0")}.webp`;
    const target = path.join(PHOTOS_DIR, album, name);
    const pipeline = sharp(source, { failOn: "none" })
      .rotate()
      .toColourspace("srgb")
      .resize({ width: maxEdge, height: maxEdge, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 5 });

    let width;
    let height;
    let bytes = 0;
    if (dryRun) {
      const { info } = await pipeline.toBuffer({ resolveWithObject: true });
      ({ width, height, size: bytes } = info);
    } else {
      await mkdir(path.dirname(target), { recursive: true });
      ({ width, height, size: bytes } = await pipeline.toFile(target));
    }
    const src = `/assets/photos/${album}/${name}`;
    entries.push({ src, width, height });
    console.log(`${dryRun ? "[dry-run] " : ""}${path.relative(ROOT, source)} -> ${src} (${width}x${height}, ${Math.round(bytes / 1024)} KB)`);
  }
}

if (entries.length === 0) {
  console.log("No images found.");
  process.exit(0);
}
console.log("\nAdd to the album's photos in src/content/photos/<album>.json (fill in alt):");
for (const e of entries) console.log(JSON.stringify({ src: e.src, alt: "", caption: "", width: e.width, height: e.height }) + ",");
if (!dryRun) console.log("\nNext: pnpm run assets:optimize -- --avif && pnpm run assets:migrate:r2");
