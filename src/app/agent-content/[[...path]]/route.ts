// Markdown version of a page for AI agents: reached through src/proxy.ts for
// `/<page>.md` URLs and for requests that prefer `Accept: text/markdown`.
import { htmlToMarkdown } from "../../../../scripts/html-to-markdown.mjs";
import { SITE_URL } from "@/lib/seo";

const MISSING =
  "# Page not found\n\nThe requested page does not exist or has moved. Browse the [site guide](https://loc.digital/llms.txt), [sitemap](https://loc.digital/sitemap.xml), or [home page](https://loc.digital/).\n";

function markdownHeaders(extra: Record<string, string> = {}) {
  return new Headers({
    "Content-Type": "text/markdown; charset=utf-8",
    Vary: "Accept",
    // Never let a negotiated response replace a cached browser page.
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    ...extra,
  });
}

async function handle(request: Request, path: string[] | undefined) {
  const segments = path ?? [];
  const pathname = `/${segments.join("/")}`.replace(/\/+$/, "") || "/";
  const origin = new URL(request.url).origin;
  // Decoded segments may carry "/" or "\" (from %2F / %5C): "//host" would resolve to
  // another origin, so only plain segments of this site's own pages are fetched.
  const target = new URL(pathname, origin);
  // Games are only available through their direct URLs.
  if (["/chess", "/caro"].includes(target.pathname) || segments.some((segment) => !segment || /[\\/]/.test(segment)) || target.origin !== origin) {
    return new Response(request.method === "HEAD" ? null : MISSING, { status: 404, headers: markdownHeaders() });
  }
  const page = await fetch(target, {
    headers: { Accept: "text/html", "x-agent-content": "1" },
    redirect: "manual",
  });
  const html = page.ok ? await page.text() : "";
  if (!html.includes('id="main-content"') || html.includes('class="app-route-fallback"')) {
    return new Response(request.method === "HEAD" ? null : MISSING, { status: 404, headers: markdownHeaders() });
  }
  const canonical = new URL(pathname, SITE_URL).href;
  const body = htmlToMarkdown(html, canonical);
  return new Response(request.method === "HEAD" ? null : body, {
    status: 200,
    headers: markdownHeaders({ "Content-Location": canonical }),
  });
}

type Context = { params: Promise<{ path?: string[] }> };

export async function GET(request: Request, { params }: Context) {
  return handle(request, (await params).path);
}

export async function HEAD(request: Request, { params }: Context) {
  return handle(request, (await params).path);
}
