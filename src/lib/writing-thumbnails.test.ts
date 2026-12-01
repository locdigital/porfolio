import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as coreModule from "../../scripts/lib/thumbnail-core.mjs";
import * as clientModule from "../../scripts/lib/pexels-client.mjs";
import { resolveWritingCover, thumbnailSrcset, type ThumbnailManifest } from "./writing-cover";

// The pipeline lives in plain .mjs scripts; inferred JS types are too narrow for test fixtures.
/* eslint-disable @typescript-eslint/no-explicit-any */
const core = coreModule as any;
const { createPexelsClient, masterImageUrl } = clientModule as any;

type Photo = {
  id: number;
  width: number;
  height: number;
  alt: string;
  avg_color: string;
  photographer: string;
  photographer_id: number;
  url: string;
  photographer_url: string;
  src: { original: string };
};

const photo = (id: number, overrides: Partial<Photo> = {}): Photo => ({
  id,
  width: 4800,
  height: 2700,
  alt: "Misty mountain valley at sunrise",
  avg_color: "#8A8C88",
  photographer: `Photographer ${id}`,
  photographer_id: id * 10,
  url: `https://www.pexels.com/photo/${id}/`,
  photographer_url: `https://www.pexels.com/@p${id}`,
  src: { original: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg` },
  ...overrides,
});

describe("parseFrontmatter", () => {
  it("reads nested maps, block lists and inline arrays", () => {
    const { data, body } = core.parseFrontmatter(`---
title: "Hello: world"
tags: [growth, "meta ads"]
draft: false
thumbnail:
  query: "foggy pine forest"
  keywords:
    - lone tree
  pexelsId: 12345
sources:
  - title: A
    url: https://a.example
---
Body`);
    expect(data.title).toBe("Hello: world");
    expect(data.tags).toEqual(["growth", "meta ads"]);
    expect(data.draft).toBe(false);
    expect(data.thumbnail).toEqual({ query: "foggy pine forest", keywords: ["lone tree"], pexelsId: 12345 });
    expect(data.sources).toEqual([{ title: "A", url: "https://a.example" }]);
    expect(body).toBe("Body");
  });
});

describe("buildSearchQueries", () => {
  it("translates abstract themes into photographic subjects instead of using the title", () => {
    const { queries, concepts } = core.buildSearchQueries({
      title: "Questions Before Dashboards",
      description: "Why analytics should start with a question, not a dashboard full of metrics.",
      category: "Growth",
      tags: ["analytics"],
      body: "Data and metrics only help when you measure what matters.",
    });
    expect(concepts[0].id).toBe("analytics");
    expect(queries[0]).toBe("minimal desk notebook natural light");
    expect(queries).not.toContain("Questions Before Dashboards");
  });

  it("puts a destination the article is about first", () => {
    const { queries } = core.buildSearchQueries(
      { title: "Sa Pa", description: "Mountain mornings in Sa Pa.", category: "Story", tags: [], body: "Fog over Sa Pa." },
      { destinations: [{ label: "Sa Pa", country: "Vietnam", names: ["sa pa", "Sa Pa"] }] },
    );
    expect(queries[0]).toBe("Sa Pa landscape");
  });

  it("honours manual query and keywords from frontmatter", () => {
    const { queries } = core.buildSearchQueries({
      title: "Anything",
      description: "",
      category: "",
      tags: [],
      body: "",
      thumbnail: { query: "foggy pine forest", keywords: ["lone tree"] },
    });
    expect(queries).toEqual(["foggy pine forest", "lone tree"]);
  });

  it("falls back to neutral editorial queries when nothing matches", () => {
    const { queries } = core.buildSearchQueries({ title: "Untitled", description: "", category: "", tags: [], body: "" });
    expect(queries).toEqual(core.DEFAULT_QUERIES);
  });
});

describe("rankCandidates", () => {
  const queries = ["mountain valley fog"];

  it("drops photos already used by other articles", () => {
    const ranked = core.rankCandidates(
      [
        { photo: photo(1), query: queries[0], queryIndex: 0, rank: 0 },
        { photo: photo(2), query: queries[0], queryIndex: 0, rank: 1 },
      ],
      { queries, excludeIds: new Set([1]) },
    );
    expect(ranked.map((c: { photo: Photo }) => c.photo.id)).toEqual([2]);
  });

  it("penalises corporate stock, portrait orientation and saturated colour", () => {
    const ranked = core.rankCandidates(
      [
        { photo: photo(10, { alt: "Business team meeting smiling at laptop" }), query: queries[0], queryIndex: 0, rank: 0 },
        { photo: photo(11, { width: 2000, height: 3000 }), query: queries[0], queryIndex: 0, rank: 1 },
        { photo: photo(12, { avg_color: "#FF0066" }), query: queries[0], queryIndex: 0, rank: 2 },
        { photo: photo(13), query: queries[0], queryIndex: 0, rank: 3 },
      ],
      { queries },
    );
    expect(ranked[0].photo.id).toBe(13);
    expect(ranked.at(-1).photo.id).toBe(10);
    expect(ranked.some((c: { photo: Photo }) => c.photo.id === 11)).toBe(false);
  });

  it("is deterministic for identical input", () => {
    const input = [3, 1, 2].map((id, rank) => ({ photo: photo(id), query: queries[0], queryIndex: 0, rank }));
    const a = core.rankCandidates(input, { queries }).map((c: { photo: Photo }) => c.photo.id);
    const b = core.rankCandidates([...input].reverse(), { queries }).map((c: { photo: Photo }) => c.photo.id);
    expect(a).toEqual(b);
  });
});

describe("classifyArticle", () => {
  const entry = { pexelsId: 5, locked: false };
  const base = { slug: "x", title: "X", draft: false, coverImage: null, thumbnail: {} };

  it("never touches manual covers, drafts or disabled articles", () => {
    expect(core.classifyArticle({ ...base, coverImage: { src: "/a.webp" } }, undefined).action).toBe("skip");
    expect(core.classifyArticle({ ...base, draft: true }, undefined).action).toBe("skip");
    expect(core.classifyArticle({ ...base, thumbnail: { disabled: true } }, undefined).action).toBe("skip");
  });

  it("generates only when missing, broken, refreshed or re-pinned", () => {
    expect(core.classifyArticle(base, undefined).action).toBe("generate");
    expect(core.classifyArticle(base, entry).action).toBe("skip");
    expect(core.classifyArticle(base, entry, { filesExist: false }).action).toBe("generate");
    expect(core.classifyArticle(base, entry, { refresh: true }).action).toBe("generate");
    expect(core.classifyArticle({ ...base, thumbnail: { pexelsId: 9 } }, entry).action).toBe("generate");
  });

  it("keeps locked thumbnails even on refresh", () => {
    expect(core.classifyArticle(base, { ...entry, locked: true }, { refresh: true }).reason).toBe("locked");
    expect(core.classifyArticle({ ...base, thumbnail: { locked: true } }, entry, { refresh: true }).reason).toBe("locked");
  });
});

describe("resolveWritingCover", () => {
  const manifest: ThumbnailManifest = {
    version: 1,
    thumbnails: {
      auto: {
        slug: "auto",
        pexelsId: 42,
        photoUrl: "https://www.pexels.com/photo/42/",
        src: "/images/writing/auto/auto-42-1200.webp",
        width: 1200,
        height: 675,
        variants: [
          { width: 1200, height: 675, src: "/images/writing/auto/auto-42-1200.webp" },
          { width: 480, height: 270, src: "/images/writing/auto/auto-42-480.webp" },
        ],
        alt: "Fog over a valley",
        avgColor: "#808080",
        photographer: "Jane",
        photographerUrl: "https://www.pexels.com/@jane",
        query: "mountain valley fog",
        generatedAt: "2026-11-30T00:00:00.000Z",
        locked: false,
      },
    },
  };

  it("prefers manual coverImage over Pexels", () => {
    const cover = resolveWritingCover(
      { slug: "auto", data: { title: "T", coverImage: { src: "/m.webp", alt: "m", width: 10, height: 5 }, thumbnail: undefined } },
      manifest,
    );
    expect(cover.kind).toBe("manual");
    expect(cover.src).toBe("/m.webp");
  });

  it("uses the Pexels thumbnail with srcset and credit", () => {
    const cover = resolveWritingCover({ slug: "auto", data: { title: "T", coverImage: undefined, thumbnail: undefined } }, manifest);
    expect(cover.kind).toBe("pexels");
    expect(cover.srcset).toBe("/images/writing/auto/auto-42-480.webp 480w, /images/writing/auto/auto-42-1200.webp 1200w");
    expect(cover.credit?.photographer).toBe("Jane");
  });

  it("falls back when there is nothing persisted", () => {
    const cover = resolveWritingCover({ slug: "new-post", data: { title: "T", coverImage: undefined, thumbnail: undefined } }, manifest);
    expect(cover.kind).toBe("fallback");
    expect(cover.width / cover.height).toBeCloseTo(16 / 9, 2);
  });

  it("builds srcset smallest first", () => {
    expect(thumbnailSrcset([{ width: 768, height: 432, src: "/b" }, { width: 480, height: 270, src: "/a" }])).toBe("/a 480w, /b 768w");
  });
});

describe("Pexels client", () => {
  let cacheDir: string | undefined;
  afterEach(async () => {
    if (cacheDir) await rm(cacheDir, { recursive: true, force: true });
    cacheDir = undefined;
  });

  const jsonResponse = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

  it("sends the key only as a header, uses spec defaults and caches results", async () => {
    cacheDir = await mkdtemp(path.join(tmpdir(), "pexels-"));
    const fetchImpl = vi.fn(async () => jsonResponse({ photos: [photo(1)], total_results: 1 }));
    const client = createPexelsClient({ apiKey: "secret-key", cacheDir, fetchImpl });

    const first = await client.search("mountain valley fog");
    const second = await client.search("mountain valley fog");

    expect(first.photos).toHaveLength(1);
    expect(second.fromCache).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [URL, RequestInit];
    expect(url.toString()).not.toContain("secret-key");
    expect(url.searchParams.get("orientation")).toBe("landscape");
    expect(url.searchParams.get("size")).toBe("large");
    expect(url.searchParams.get("per_page")).toBe("15");
    expect((init.headers as Record<string, string>).Authorization).toBe("secret-key");
  });

  it("retries rate-limited requests", async () => {
    cacheDir = await mkdtemp(path.join(tmpdir(), "pexels-"));
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}, 429, { "retry-after": "0.01" }))
      .mockResolvedValueOnce(jsonResponse({ photos: [photo(2)], total_results: 1 }));
    const client = createPexelsClient({ apiKey: "k", cacheDir, fetchImpl, logger: { warn() {} } });
    const result = await client.search("calm sea");
    expect(result.photos[0].id).toBe(2);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("fails clearly without a key and never calls the network", async () => {
    const fetchImpl = vi.fn();
    const client = createPexelsClient({ apiKey: "", fetchImpl });
    expect(client.hasKey).toBe(false);
    await expect(client.search("x")).rejects.toThrow("PEXELS_API_KEY");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("requests a 2400px compressed master", () => {
    const url = new URL(masterImageUrl(photo(7)));
    expect(url.searchParams.get("w")).toBe("2400");
    expect(url.searchParams.get("auto")).toBe("compress");
  });
});

describe("writing grids: partitionRows", () => {
  it("never leaves a single image alone on a row and keeps order", async () => {
    // @ts-ignore — plain ESM script without type declarations
    const { partitionRows } = (await import("../../scripts/writing-grids.mjs")) as any;
    for (const ratios of [[1.5, 1.33, 1.5], [1.5, 0.67, 1.5, 1.5, 1.5], [1.33, 1.5, 1.5, 1.5]]) {
      const rows: number[][] = partitionRows(ratios, 2.8);
      expect(rows.flat()).toEqual(ratios.map((_, i) => i));
      expect(rows.every((row) => row.length > 1)).toBe(true);
    }
  });
});
