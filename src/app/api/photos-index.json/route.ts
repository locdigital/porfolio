import { getPhotosIndexData } from "@/components/photos/photos-index-data";
import { jsonCachedResponse } from "@/lib/cache/headers";

export const dynamic = "force-static";

// Full grid for the Photos library: fetched by the page script instead of being
// inlined, so the ~300KB list is not shipped twice (HTML + RSC payload).
export async function GET() {
  return jsonCachedResponse((await getPhotosIndexData()).compactPhotosPayload);
}
