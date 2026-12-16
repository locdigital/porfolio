import { buildPhotosWidgetPayload } from "@/lib/api/photos-feed";
import { jsonCachedResponse } from "@/lib/cache/headers";

export const dynamic = "force-static";

export async function GET() {
  return jsonCachedResponse(await buildPhotosWidgetPayload());
}
