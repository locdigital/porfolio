import type { APIRoute } from "astro";
import { getAllNotes } from "../../lib/notes/load-notes";
import { CACHE_CONTROL, jsonCachedResponse } from "../../lib/cache/headers";

export const prerender = true;

/**
 * Notes app data: every Writing article as a note, plus hand-written notes.
 * Revalidated on every request so an edited article never shows a stale copy.
 */
export const GET: APIRoute = async () =>
  jsonCachedResponse({ notes: await getAllNotes() }, CACHE_CONTROL.htmlDocument);
