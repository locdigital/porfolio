import SiteHead from "@/components/layout/SiteHead";
import A from "@/components/next/A";
import { ChevronRight } from "@/components/icons/phosphor";
import { getUiCopy } from "@/i18n/ui";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  PERSON_NAME,
  type BreadcrumbItem,
  type JsonLd,
} from "@/lib/seo";

export interface WorkspacePageProps {
  /** Route path of this page (canonical URL, Markdown alternate). */
  currentPath: string;
  title?: string;
  pageTitle?: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  maxWidthVariant?: "default" | "reading" | "gallery";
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
  fullBleed?: boolean;
  /** Content language (BCP 47) when it differs from the site default (English). */
  lang?: string;
  /** hreflang alternates, as site paths. */
  alternates?: { hrefLang: string; path: string }[];
  children?: React.ReactNode;
}

/** One page inside the Workspace window: its metadata, width variant and breadcrumbs. */
export default function WorkspacePage(props: WorkspacePageProps) {
  const copy = getUiCopy();
  const {
    currentPath,
    title = copy.workspaceTitle,
    description = DEFAULT_DESCRIPTION,
    breadcrumbs,
    maxWidthVariant = "default",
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
    fullBleed = false,
    lang,
    alternates,
    children,
  } = props;

  const contentClass = [
    "workspace-content",
    maxWidthVariant === "reading" && "workspace-content--reading",
    maxWidthVariant === "gallery" && "workspace-content--gallery",
    fullBleed && "is-fullbleed",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={contentClass} lang={lang && lang !== "en" ? lang : undefined}>
      <SiteHead
        path={currentPath}
        title={title}
        siteName={copy.siteName}
        description={description}
        breadcrumbs={breadcrumbs}
        schema={schema}
        pageType={pageType}
        ogImage={ogImage}
        ogImageAlt={ogImageAlt}
        ogType={ogType}
        author={author}
        datePublished={datePublished}
        dateModified={dateModified}
        noindex={noindex}
        robots={robots}
        lang={lang}
        alternates={alternates}
      />
      <div className="workspace-doc-main">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="dash-breadcrumbs" aria-label={copy.breadcrumbsAriaLabel}>
            <ol>
              {breadcrumbs.map((crumb, idx) => (
                <li key={`${idx}-${crumb.label}`}>
                  {idx > 0 && (
                    <span className="dash-crumb-sep">
                      <ChevronRight size={12} aria-hidden="true" />
                    </span>
                  )}
                  {crumb.href ? (
                    <A href={crumb.href} className="dash-crumb-link">
                      {crumb.label}
                    </A>
                  ) : (
                    <span className="dash-crumb-current" aria-current="page">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {children}
      </div>
    </div>
  );
}
