import { NextResponse, type NextRequest } from "next/server";
import { preferredRepresentation } from "../scripts/agent-content-handler.mjs";

/**
 * Content negotiation for AI agents: `/<page>.md`, or any page requested with
 * `Accept: text/markdown`, is answered by the Markdown route (app/agent-content).
 */
/** Scraped source data kept in public/ for local scripts; never served. */
const PRIVATE_DATA = [/^\/instagram_workflowspace\/.+\.(txt|csv|json)$/i, /\/\.gitkeep$/];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PRIVATE_DATA.some((pattern) => pattern.test(pathname))) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (request.headers.get("x-agent-content")) return NextResponse.next();

  if (pathname.endsWith(".md")) {
    const page = pathname === "/index.md" ? "" : pathname.slice(0, -3);
    return NextResponse.rewrite(new URL(`/agent-content${page}`, request.url));
  }

  const accept = request.headers.get("accept") ?? "*/*";
  if (preferredRepresentation(accept) === "markdown") {
    return NextResponse.rewrite(new URL(`/agent-content${pathname === "/" ? "" : pathname}`, request.url));
  }

  const response = NextResponse.next();
  response.headers.set("Vary", "Accept");
  return response;
}

export const config = {
  // Pages only: skip framework files, APIs, public assets and anything with a file extension except .md.
  matcher: [
    "/((?!_next/|api/|agent-content|assets/|images/|uploads/|vendor/|fonts/|.*\\.(?!md$)[a-zA-Z0-9]{2,5}$).*)",
    "/instagram_workflowspace/:path*",
    "/:path*/.gitkeep",
  ],
};
