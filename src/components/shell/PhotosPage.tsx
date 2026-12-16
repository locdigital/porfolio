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

export interface PhotosPageProps {
  currentPath: string;
  title?: string;
  pageTitle?: string;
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
  fullBleed?: boolean;
  maxWidthVariant?: "default" | "reading" | "gallery";
  children?: React.ReactNode;
}

const PHOTOS_HOME = "/photos";

/** One page inside the Photos window. */
export default function PhotosPage(props: PhotosPageProps) {
  const copy = getUiCopy();
  const {
    currentPath,
    title = copy.photosUi.seoTitle,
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
    fullBleed = false,
    children,
  } = props;

  const head = (
    <SiteHead
      path={currentPath}
      title={title}
      siteName={copy.photosWindowTitle}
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
    />
  );

  if (fullBleed) {
    return (
      <div className="photos-page photos-page--fullbleed" style={{ display: "contents" }}>
        {head}
        {children}
      </div>
    );
  }

  return (
    <div className="photos-detail-container">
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
      <footer className="photos-detail-footer" aria-label={copy.footerAriaLabel}>
        <A href={PHOTOS_HOME} className="dash-link">
          {copy.mobileBackToPhotos}
        </A>
      </footer>
      {/* Last, so the JSON-LD <script> does not take a slot in the enter stagger. */}
      {head}
    </div>
  );
}
