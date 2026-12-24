import type { Metadata, Viewport } from "next";
import "../styles/global.css";
import "../styles/dashboard.css";
import "../styles/motion-tokens.css";
import "../styles/page-transitions.css";
import "../styles/motion-layer.css";
import "../components/dock/dock.styles.css";
import { GTM_CONTAINER_ID, WORKSPACE_WALLPAPER } from "@/config/site";
import { SITE_URL } from "@/lib/seo";
import { BOOT_SCRIPT } from "@/components/shell/boot-script";
import { EXTENSION_GUARD_SCRIPT } from "@/components/shell/extension-guard";
import DesktopShellHost from "@/components/shell/DesktopShellHost";
import RouteEvents from "@/components/shell/RouteEvents";
import { Analytics } from "@vercel/analytics/next";
import AwayTabTitle from "@/components/shell/AwayTabTitle";
import ScreenshotShortcut from "@/components/shell/ScreenshotShortcut";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-visual",
  themeColor: "#FFFFFF",
};

const gtmSrc = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`;
// Classic (non-module) script so `gtag`/`dataLayer` stay global, as GTM expects.
const GTM_BOOTSTRAP = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());
if(!window.__gtmQueued){window.__gtmQueued=true;var loadGtm=function(){var s=document.createElement('script');s.async=true;s.src=${JSON.stringify(gtmSrc)};document.head.appendChild(s);};
var scheduleGtm=function(){if('requestIdleCallback' in window)requestIdleCallback(loadGtm,{timeout:3000});else setTimeout(loadGtm,1500);};
if(document.readyState==='complete')scheduleGtm();else window.addEventListener('load',scheduleGtm,{once:true});}`;

const TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const cfWebAnalyticsToken = (process.env.PUBLIC_CF_WEB_ANALYTICS_TOKEN || "").trim();
  return (
    <html lang="en" data-desktop-app="workspace" suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "development" && (
          <script dangerouslySetInnerHTML={{ __html: EXTENSION_GUARD_SCRIPT }} />
        )}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <meta name="is-agentic-site-type" content="business" />
        {/* AwayTabTitle swaps this for the waving icon while the tab is hidden. */}
        <link id="site-favicon" rel="icon" type="image/png" sizes="64x64" href="/favicon-smile.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="preload" href="/fonts/inter-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link
          rel="preload"
          href={WORKSPACE_WALLPAPER.src}
          imageSrcSet={WORKSPACE_WALLPAPER.srcset}
          imageSizes={WORKSPACE_WALLPAPER.sizes}
          as="image"
          type="image/webp"
          media="(min-width: 1024px)"
          fetchPriority="high"
        />
        <script dangerouslySetInnerHTML={{ __html: GTM_BOOTSTRAP }} />
        {cfWebAnalyticsToken && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfWebAnalyticsToken })}
          />
        )}
      </head>
      <body suppressHydrationWarning>
        <RouteEvents />
        {/* Desktop wallpaper, dock and floating apps persist across every navigation. */}
        <div className="workspace-canvas">
          <div className="workspace-wallpaper" aria-hidden="true">
            <picture className="workspace-wallpaper-picture">
              <source
                media="(min-width: 1024px)"
                srcSet={WORKSPACE_WALLPAPER.srcset}
                sizes={WORKSPACE_WALLPAPER.sizes}
                type="image/webp"
              />
              <img
                className="workspace-wallpaper-image"
                alt=""
                width={WORKSPACE_WALLPAPER.width}
                height={WORKSPACE_WALLPAPER.height}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                src={TRANSPARENT_PIXEL}
              />
            </picture>
          </div>

          <div className="workspace-dock-persist">
            <DesktopShellHost />
          </div>

          {children}
        </div>
        <AwayTabTitle />
        <ScreenshotShortcut />
        <Analytics />
      </body>
    </html>
  );
}
