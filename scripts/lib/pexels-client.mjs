/**
 * Server-side Pexels API client (Node only — never import from browser code).
 *
 *   GET https://api.pexels.com/v1/search   (orientation=landscape, size=large, per_page=15, locale=en-US)
 *   GET https://api.pexels.com/v1/photos/:id
 *
 * - Authenticates with PEXELS_API_KEY (Authorization header, never logged).
 * - Caches JSON responses on disk (.cache/pexels/, git-ignored) so repeated runs
 *   and previews don't spend the 200 requests/hour quota.
 * - Retries 429 and 5xx with backoff, honouring Retry-After / X-Ratelimit-Reset.
 * - Every failure surfaces as a PexelsError so callers can degrade gracefully.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DEFAULT_API_BASE = "https://api.pexels.com/v1";
const DEFAULT_CACHE_DIR = path.join(process.cwd(), ".cache/pexels");
const DEFAULT_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export const SEARCH_DEFAULTS = Object.freeze({
  orientation: "landscape",
  size: "large",
  per_page: 15,
  locale: "en-US",
});

export class PexelsError extends Error {
  constructor(message, { status, retryable = false, cause } = {}) {
    super(message, { cause });
    this.name = "PexelsError";
    this.status = status;
    this.retryable = retryable;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function retryDelay(response, attempt) {
  const retryAfter = Number(response?.headers.get("retry-after"));
  if (Number.isFinite(retryAfter) && retryAfter > 0) return Math.min(retryAfter * 1000, 60_000);
  const reset = Number(response?.headers.get("x-ratelimit-reset"));
  if (Number.isFinite(reset) && reset > 0) {
    const wait = reset * 1000 - Date.now();
    if (wait > 0 && wait <= 60_000) return wait;
  }
  return Math.min(1000 * 2 ** attempt, 15_000);
}

export function createPexelsClient({
  apiKey = process.env.PEXELS_API_KEY,
  // Overridable for local integration tests only.
  apiBase = process.env.PEXELS_API_BASE || DEFAULT_API_BASE,
  cacheDir = DEFAULT_CACHE_DIR,
  cacheTtlMs = DEFAULT_TTL_MS,
  fetchImpl = globalThis.fetch,
  maxRetries = 3,
  timeoutMs = 15_000,
  logger = console,
} = {}) {
  const key = String(apiKey ?? "").trim();
  let lastRateLimit = null;

  const cachePath = (kind, id) => path.join(cacheDir, kind, `${id}.json`);

  async function readCache(kind, id) {
    try {
      const raw = JSON.parse(await readFile(cachePath(kind, id), "utf8"));
      if (Date.now() - raw.cachedAt < cacheTtlMs) return raw.data;
    } catch {
      // Missing or corrupt cache entries are simply refetched.
    }
    return null;
  }

  async function writeCache(kind, id, data) {
    try {
      await mkdir(path.join(cacheDir, kind), { recursive: true });
      await writeFile(cachePath(kind, id), JSON.stringify({ cachedAt: Date.now(), data }));
    } catch (error) {
      logger.warn?.(`[pexels] Could not write cache: ${error.message}`);
    }
  }

  async function request(pathname, params = {}) {
    if (!key) throw new PexelsError("PEXELS_API_KEY is not set", { status: 401 });
    const url = new URL(`${apiBase.replace(/\/+$/, "")}${pathname}`);
    for (const [name, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") url.searchParams.set(name, String(value));
    }

    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      let response;
      try {
        response = await fetchImpl(url, {
          headers: { Authorization: key, Accept: "application/json" },
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (error) {
        lastError = new PexelsError(`Network error calling Pexels: ${error.message}`, { retryable: true, cause: error });
        if (attempt < maxRetries) {
          await sleep(retryDelay(null, attempt));
          continue;
        }
        throw lastError;
      }

      const remaining = response.headers.get("x-ratelimit-remaining");
      if (remaining !== null) lastRateLimit = { remaining: Number(remaining), limit: Number(response.headers.get("x-ratelimit-limit")) };

      if (response.ok) return response.json();

      const retryable = response.status === 429 || response.status >= 500;
      lastError = new PexelsError(`Pexels responded ${response.status} for ${pathname}`, { status: response.status, retryable });
      if (!retryable || attempt === maxRetries) throw lastError;
      const wait = retryDelay(response, attempt);
      logger.warn?.(`[pexels] ${response.status} — retrying in ${Math.round(wait / 1000)}s`);
      await sleep(wait);
    }
    throw lastError;
  }

  async function search(query, options = {}) {
    const params = { ...SEARCH_DEFAULTS, ...options, query: String(query).trim() };
    const id = createHash("sha1").update(JSON.stringify(params)).digest("hex").slice(0, 20);
    const cached = await readCache("search", id);
    if (cached) return { ...cached, fromCache: true };
    const data = await request("/search", params);
    const result = { query: params.query, photos: Array.isArray(data.photos) ? data.photos : [], total: data.total_results ?? 0 };
    await writeCache("search", id, result);
    return { ...result, fromCache: false };
  }

  async function getPhoto(id) {
    const cached = await readCache("photo", String(id));
    if (cached) return cached;
    const data = await request(`/photos/${encodeURIComponent(id)}`);
    await writeCache("photo", String(id), data);
    return data;
  }

  /** Download image bytes from the Pexels CDN (no API quota). */
  async function download(url) {
    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        const response = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs * 4) });
        if (!response.ok) {
          lastError = new PexelsError(`Image download failed (${response.status})`, { status: response.status, retryable: response.status >= 500 });
          if (!lastError.retryable) throw lastError;
        } else {
          return Buffer.from(await response.arrayBuffer());
        }
      } catch (error) {
        lastError = error instanceof PexelsError ? error : new PexelsError(`Image download failed: ${error.message}`, { retryable: true, cause: error });
        if (!lastError.retryable) throw lastError;
      }
      if (attempt < maxRetries) await sleep(retryDelay(null, attempt));
    }
    throw lastError;
  }

  return {
    hasKey: Boolean(key),
    search,
    getPhoto,
    download,
    get rateLimit() {
      return lastRateLimit;
    },
  };
}

/** Download URL for a Pexels photo at a sensible master size for 1200px output. */
export function masterImageUrl(photo, width = 2400) {
  const base = photo?.src?.original;
  if (!base) throw new PexelsError(`Photo ${photo?.id} has no original URL`);
  const url = new URL(base);
  url.searchParams.set("auto", "compress");
  url.searchParams.set("cs", "tinysrgb");
  url.searchParams.set("w", String(width));
  return url.toString();
}
