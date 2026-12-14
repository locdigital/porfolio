#!/usr/bin/env node
/**
 * Delivery-size copies for local UI images that are not served from Cloudflare R2.
 *
 *   node scripts/optimize-static-images.mjs [--force]
 *
 * - Logos (shown at 34–48px in round badges): 144px WebP (3× the largest display
 *   size), shorter side = 144 so `object-fit: cover` never upsamples.
 *   Output: public/assets/logos/opt/<name>.webp
 * - Desktop wallpaper: 1920px + 2880px + 3840px WebP for a responsive srcset, so
 *   Retina/5K screens get a full-resolution, sharp image. Master: 3840px WebP (q95)
 *   exported from the original DSC_6757.jpg.
 *   Output: public/images/wallpaper/sapa-ridge-<w>.webp
 *
 * Originals are never modified. Idempotent: existing outputs are skipped unless --force.
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const FORCE = process.argv.includes("--force");
const LOGO_DIR = path.join(ROOT, "public/assets/logos");
const LOGO_OUT = path.join(LOGO_DIR, "opt");
const LOGO_SIZE = 144;
const WALLPAPER_SRC = path.join(ROOT, "public/images/wallpaper-sapa-ridge-hd.webp");
const WALLPAPER_OUT = path.join(ROOT, "public/images/wallpaper");
const WALLPAPER_WIDTHS = [1920, 2880, 3840];

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

async function isRaster(file) {
  try {
    const meta = await sharp(file).metadata();
    return Boolean(meta.width);
  } catch {
    return false; // e.g. an HTML error page saved with a .png name
  }
}

async function optimizeLogos() {
  await mkdir(LOGO_OUT, { recursive: true });
  const files = (await readdir(LOGO_DIR)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
  let before = 0;
  let after = 0;
  for (const file of files) {
    const source = path.join(LOGO_DIR, file);
    if (!(await isRaster(source))) {
      console.log(`  skip ${file} (not a raster image)`);
      continue;
    }
    const base = file.replace(/\.(png|jpe?g|webp)$/i, "");
    // When both logo-x.png and logo-x.webp exist, the .webp is the one the site uses.
    if (!/\.webp$/i.test(file) && files.includes(`${base}.webp`)) continue;
    const target = path.join(LOGO_OUT, `${base}.webp`);
    if (!FORCE && existsSync(target)) continue;
    const data = await sharp(source)
      .resize({ width: LOGO_SIZE, height: LOGO_SIZE, fit: "outside", withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 90, effort: 6 })
      .toBuffer();
    await writeFile(target, data);
    const original = (await stat(source)).size;
    before += original;
    after += data.length;
    console.log(`  ${file.padEnd(32)} ${kb(original).padStart(7)} → ${kb(data.length).padStart(6)}`);
  }
  if (before) console.log(`  logos: ${kb(before)} → ${kb(after)}`);
}

async function optimizeWallpaper() {
  await mkdir(WALLPAPER_OUT, { recursive: true });
  for (const width of WALLPAPER_WIDTHS) {
    const target = path.join(WALLPAPER_OUT, `sapa-ridge-${width}.webp`);
    if (!FORCE && existsSync(target)) continue;
    const data = await sharp(WALLPAPER_SRC)
      .resize({ width, withoutEnlargement: true, kernel: "lanczos3" })
      .webp({ quality: 86, effort: 6, smartSubsample: true })
      .toBuffer();
    await writeFile(target, data);
    console.log(`  wallpaper ${width}px → ${kb(data.length)}`);
  }
}

console.log("Logos");
await optimizeLogos();
console.log("Wallpaper");
await optimizeWallpaper();
