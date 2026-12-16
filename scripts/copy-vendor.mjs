/**
 * Copies browser-only vendor files that are loaded by URL at runtime into public/vendor/
 * (MapLibre's worker modules and stylesheet). Runs before dev and build.
 */
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const maplibreDist = path.dirname(require.resolve("maplibre-gl/dist/maplibre-gl.css"));
const target = path.resolve("public/vendor/maplibre");
await mkdir(target, { recursive: true });
for (const file of ["maplibre-gl.css", "maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  await copyFile(path.join(maplibreDist, file), path.join(target, file));
}
