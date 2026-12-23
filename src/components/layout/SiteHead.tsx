/**
 * Per-page SEO + social metadata and the JSON-LD graph. React hoists <title>, <meta>
 * and <link> into <head> and keeps them updated across client-side navigation.
 * Site-wide head tags (icons, preloads, analytics) live in app/layout.tsx.
 */
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  PERSON_NAME,
  SITE_URL,
  absoluteUrl,
  breadcrumbListSchema,
  canonicalPath,
  canonicalUrl,
  graphSchema,
  pageSchema,
  safeJsonLd,
  type BreadcrumbItem,
  type JsonLd,
} from "../../lib/seo";
interface Props {
  title: string;
  siteName: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  schema?: JsonLd | JsonLd[];
  pageType?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: "website" | "article" | "profile";
  author?: string;
  datePublished?: string;
  dateModified?: string;
  noindex?: boolean;
  robots?: string;
  /** Path of the page (for canonical and Markdown alternate URLs). */
  path: string;
  /** Content language (BCP 47). Defaults to English. */
  lang?: string;
  /** Language alternates (hreflang), as site paths. Include the page itself and x-default. */
  alternates?: { hrefLang: string; path: string }[];
}

const OG_LOCALE: Record<string, string> = { en: "en_US", vi: "vi_VN" };

export default function SiteHead(props: Props & { children?: React.ReactNode }) {


const {
  title,
  siteName,
  description = DEFAULT_DESCRIPTION,
  breadcrumbs,
  schema = [],
  pageType = "WebPage",
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = DEFAULT_OG_IMAGE_ALT,
  ogType = "website",
  author = PERSON_NAME,
  datePublished,
  dateModified,
  noindex = false,
  robots,
  lang = "en",
  alternates = [],
} = props;

const canonicalHref = canonicalUrl(props.path);
const normalizedPath = canonicalPath(props.path);
const markdownPath = normalizedPath === "/" ? "/index.md" : `${normalizedPath}.md`;
const markdownUrl = new URL(markdownPath, SITE_URL).toString();
const resolvedOgImage = absoluteUrl(ogImage);
const robotsDirective = robots ?? (noindex ? "noindex, nofollow" : "index, follow");

const pageSchemas = (Array.isArray(schema) ? schema.flat() : [schema]).filter(Boolean);
const breadcrumbNode =
  !noindex && breadcrumbs && breadcrumbs.length > 0
    ? breadcrumbListSchema(breadcrumbs, canonicalHref)
    : null;
const hasExplicitWebPage = pageSchemas.some((node) => {
  const id = node?.["@id"];
  return typeof id === "string" && id.endsWith("#webpage");
});
const autoWebPageNode =
  !noindex && !hasExplicitWebPage
    ? pageSchema({
        url: canonicalHref,
        title,
        description,
        type: pageType,
        primaryImageUrl: resolvedOgImage,
        datePublished,
        dateModified,
        lang,
        breadcrumbId: breadcrumbNode?.["@id"] as string | undefined,
      })
    : null;
const graphNodes: JsonLd[] = [
  ...(autoWebPageNode ? [autoWebPageNode] : []),
  ...(breadcrumbNode ? [breadcrumbNode] : []),
  ...pageSchemas,
];
const jsonLd = !noindex ? safeJsonLd(graphSchema(graphNodes)) : "";
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robotsDirective} />
      {!noindex && author && <meta name="author" content={author} />}

      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={resolvedOgImage} />
      <meta property="og:image:alt" content={ogImageAlt} />
      {!noindex && <meta property="og:url" content={canonicalHref} />}
      <meta property="og:type" content={ogType} />
      <meta property="og:locale" content={OG_LOCALE[lang] ?? "en_US"} />
      {alternates
        .filter((alt) => alt.hrefLang !== lang && alt.hrefLang !== "x-default" && OG_LOCALE[alt.hrefLang])
        .map((alt) => (
          <meta key={`og-alt-${alt.hrefLang}`} property="og:locale:alternate" content={OG_LOCALE[alt.hrefLang]} />
        ))}
      <meta property="og:site_name" content={siteName} />
      {ogType === "article" && datePublished && <meta property="article:published_time" content={datePublished} />}
      {ogType === "article" && dateModified && <meta property="article:modified_time" content={dateModified} />}
      {ogType === "article" && author && <meta property="article:author" content={author} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedOgImage} />
      <meta name="twitter:image:alt" content={ogImageAlt} />

      {!noindex && <link rel="canonical" href={canonicalHref} />}
      {!noindex && <link rel="alternate" type="text/markdown" href={markdownUrl} title="Markdown version" />}
      {!noindex &&
        alternates.map((alt) => (
          <link key={`hreflang-${alt.hrefLang}`} rel="alternate" hrefLang={alt.hrefLang} href={canonicalUrl(alt.path)} />
        ))}

      {props.children}
      {!noindex && jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
    </>
  );
}
