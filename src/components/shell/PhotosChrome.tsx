"use client";
import { usePathname } from "next/navigation";
import A from "@/components/next/A";
import MacTitlebar from "@/components/dashboard/MacTitlebar";
import { ChevronLeft } from "@/components/icons/phosphor";
import { getUiCopy } from "@/i18n/ui";

const PHOTOS_HOME = "/photos";

/** Photos window titlebar + header; the header switches between the brand and a back link. */
export default function PhotosChrome() {
  const copy = getUiCopy();
  const pathname = usePathname().replace(/\/+$/, "") || "/";
  const isRoot = pathname === PHOTOS_HOME;
  const windowTitle = isRoot ? `${copy.photosUi.pageTitle} · ${copy.authorName}` : copy.photosWindowTitle;
  return (
    <>
      <MacTitlebar title={windowTitle} appLabel={copy.nav.photos} />
      <header className="photos-standalone-header" aria-label={copy.photosUi.pageTitle}>
        <div className="photos-standalone-header-left">
          {isRoot ? (
            <A href={PHOTOS_HOME} className="photos-brand-link" aria-current="page">
              <span className="photos-brand-title">{copy.photosUi.pageTitle}</span>
              <span className="photos-brand-author" aria-hidden="true">
                · {copy.authorName}
              </span>
            </A>
          ) : (
            <div className="photos-detail-nav">
              <A href={PHOTOS_HOME} className="photos-back-link" aria-label={copy.mobileBackToPhotos}>
                <ChevronLeft size={16} aria-hidden="true" />
                <span>{copy.photosUi.detail.breadcrumbPhotos}</span>
              </A>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
