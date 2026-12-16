import { getAllNotes } from "@/lib/notes/load-notes";
import { CACHE_CONTROL, jsonCachedResponse } from "@/lib/cache/headers";

export const dynamic = "force-static";

/** Notes app data: every Writing article as a note, plus hand-written notes. */
export async function GET() {
  return jsonCachedResponse({ notes: await getAllNotes() }, CACHE_CONTROL.htmlDocument);
}
