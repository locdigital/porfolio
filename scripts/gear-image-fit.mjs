#!/usr/bin/env node
/**
 * Optical sizing for Gear thumbnails.
 *
 * Product shots arrive with very different transparent margins, so at the same
 * box size some items look tiny and others fill the frame. This script measures
 * the visible pixels of every image in src/content/gear/setup.json and writes
 * data/gear-image-fit.json: a per-slug scale and offset that makes each item's
 * longest visible side TARGET of the box and centres it.
 *
 * Usage: node scripts/gear-image-fit.mjs
 * Re-run after adding or replacing a gear image.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SETUP = path.join(ROOT, 'src/content/gear/setup.json');
const OUT = path.join(ROOT, 'data/gear-image-fit.json');
// Longest visible side as a fraction of the thumbnail box.
const TARGET = 0.82;
const ALPHA_THRESHOLD = 10;

async function loadImage(src) {
  if (src.startsWith('/')) return fs.readFileSync(path.join(ROOT, 'public', src));
  const res = await fetch(src);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${src}`);
  return Buffer.from(await res.arrayBuffer());
}

async function visibleBox(buffer) {
  const meta = await sharp(buffer).metadata();
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const o = (y * info.width + x) * 4;
      const nearWhite = data[o] > 245 && data[o + 1] > 245 && data[o + 2] > 245;
      const visible = data[o + 3] > ALPHA_THRESHOLD && !(nearWhite && !meta.hasAlpha);
      if (!visible) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return null;
  return { width: info.width, height: info.height, x0: minX, y0: minY, x1: maxX + 1, y1: maxY + 1 };
}

const round = (n) => Math.round(n * 1000) / 1000;

const setup = JSON.parse(fs.readFileSync(SETUP, 'utf8'));
const items = (setup.sections || []).flatMap((section) => section.items || []);
const result = {};

for (const item of items) {
  if (!item.image || !item.slug) continue;
  try {
    const b = await visibleBox(await loadImage(item.image));
    if (!b) continue;
    // object-fit: contain inside a 1×1 box.
    const fit = Math.min(1 / b.width, 1 / b.height);
    const visibleW = (b.x1 - b.x0) * fit;
    const visibleH = (b.y1 - b.y0) * fit;
    const scale = TARGET / Math.max(visibleW, visibleH);
    // Offset of the visible centre from the box centre, in box fractions.
    const dx = ((b.x0 + b.x1) / 2 - b.width / 2) * fit;
    const dy = ((b.y0 + b.y1) / 2 - b.height / 2) * fit;
    result[item.slug] = { scale: round(scale), x: round(-dx * scale * 100), y: round(-dy * scale * 100) };
    console.log(`${item.slug.padEnd(40)} scale ${result[item.slug].scale}`);
  } catch (error) {
    console.warn(`skip ${item.slug}: ${error.message}`);
  }
}

fs.writeFileSync(OUT, `${JSON.stringify(result, null, 2)}\n`);
console.log(`\nWrote ${Object.keys(result).length} entries to ${path.relative(ROOT, OUT)}`);
