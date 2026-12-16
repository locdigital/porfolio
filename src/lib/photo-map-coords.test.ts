import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolvePhotoCoords } from "./photo-map-coords";

const albumsDir = path.resolve(import.meta.dirname, "../content/photos");
const albums = readdirSync(albumsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(path.join(albumsDir, file), "utf8")) as {
    slug: string;
    latitude?: string;
    longitude?: string;
  });

describe("Photos map pins", () => {
  // A new album must also get a pin on /photos#map: add it to DESTINATION_COORDS
  // in photo-map-coords.ts, or set latitude/longitude in the album JSON.
  it.each(albums.map((album) => [album.slug, album] as const))("%s has map coordinates", (slug, album) => {
    expect(resolvePhotoCoords(slug, album.latitude, album.longitude)).not.toBeNull();
  });
});
