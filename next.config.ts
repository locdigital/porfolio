import type { NextConfig } from "next";

const R2_ASSET_HOST = (() => {
  try {
    return new URL(process.env.PUBLIC_ASSET_BASE_URL || "https://assets.loc.digital").hostname;
  } catch {
    return "assets.loc.digital";
  }
})();

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // SAMEORIGIN keeps the site's own ?embed=1 app windows working while blocking third-party framing.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // The site uses none of these; autoplay/encrypted-media stay allowed for the YouTube player.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  trailingSlash: false,
  reactStrictMode: true,
  // These routes read image EXIF during prerendering. Vercel serves public assets separately.
  outputFileTracingExcludes: {
    "/photos": ["./public/**/*"],
    "/api/photos-index.json": ["./public/**/*"],
  },
  // Hide the idle Next.js "N" badge in dev; errors still surface when they happen.
  devIndicators: false,
  env: {
    PUBLIC_ASSET_BASE_URL: process.env.PUBLIC_ASSET_BASE_URL ?? "",
    PUBLIC_CF_WEB_ANALYTICS_TOKEN: process.env.PUBLIC_CF_WEB_ANALYTICS_TOKEN ?? "",
    PUBLIC_TURNSTILE_SITE_KEY: process.env.PUBLIC_TURNSTILE_SITE_KEY ?? "",
  },
  images: {
    // Images are pre-optimised (WebP + srcset) and served from R2.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: R2_ASSET_HOST },
      { protocol: "https", hostname: "assets.loc.digital" },
      { protocol: "https", hostname: "65wv0vnolo.ufs.sh" },
    ],
  },
  async redirects() {
    return [
      { source: "/contact", destination: "/about", permanent: true },
      { source: "/service", destination: "/services", permanent: true },
      { source: "/experience", destination: "/about", permanent: true },
      { source: "/growth", destination: "/", permanent: true },
      { source: "/growth/:path*", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/vendor/stockfish/19.0.2/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/vendor/stockfish/19.0.2/:file.wasm",
        headers: [{ key: "Content-Type", value: "application/wasm" }],
      },
      {
        source: "/:dir(images/writing/auto|images/writing/inline|images/wallpaper|assets/logos/opt)/:file*.webp",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
      {
        source: "/api/:name(photos|photos-index|photos-widget|notes).json",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
