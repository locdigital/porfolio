/**
 * Copies browser-only vendor files that are loaded by URL at runtime into public/vendor/
 * (MapLibre and Stockfish). Runs before dev and build.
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

// Keep the unmodified, standalone workers next to their matching embedded-NNUE WASM.
const stockfish = path.dirname(require.resolve("stockfish"));
const { version } = require("stockfish/package.json");
const engines = path.resolve("public/vendor/stockfish", version);
await mkdir(engines, { recursive: true });
for (const variant of ["single", "lite-single"]) {
  const name = `stockfish-19-${variant}`;
  await copyFile("scripts/stockfish.worker.js", path.join(engines, name + ".js"));
  await copyFile(path.join(stockfish, "bin", name + ".js"), path.join(engines, name + ".engine.js"));
  await copyFile(path.join(stockfish, "bin", name + ".wasm"), path.join(engines, name + ".wasm"));
}
await copyFile(path.join(stockfish, "Copying.txt"), path.join(engines, "GPL-3.0.txt"));
await copyFile(require.resolve("chess.js/LICENSE"), path.join(engines, "chess.js-LICENSE.txt"));
