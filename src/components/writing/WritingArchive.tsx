import WorkspacePage from "@/components/shell/WorkspacePage";
import { ArrowRight } from "@/components/icons/f7";
import ResponsiveImage from "../ui/ResponsiveImage";
import "../../styles/writing-vibes.css";
import { getWritingEntries, writingCategorySlug } from "../../lib/writing";
import { formatDate } from "../../lib/i18n";
import { canonicalUrl, collectionPageSchema } from "../../lib/seo";
import { coverStyle, resolveWritingCover } from "../../lib/writing-cover";
interface Props {
  category?: string;
}
import A from "@/components/next/A";
import "./WritingArchive.styles.css";

export default async function WritingArchive(props: Props & { children?: React.ReactNode; currentPath?: string }) {
const { category } = props;

const allEntries = await getWritingEntries();
const entries = category ? allEntries.filter((entry) => entry.data.category === category) : allEntries;
const samplePreview = entries.length > 0 && entries.every((entry) => entry.data.sample);
const featuredEntries = entries.slice(0, 2);
const timelineEntries = entries.slice(2);
const featuredFallbacks = [
  {
    src: "/assets/photos/sa-pa/DSC_6711.webp",
    alt: "Clouds drifting over the mountain valleys of Sa Pa, photographed by Phuc Loc Nguyen",
  },
  {
    src: "/assets/photos/singapore/singapore-23.webp",
    alt: "Supertree Grove glowing at night in Singapore, photographed by Phuc Loc Nguyen",
  },
];

const archiveDate = (date: Date) => formatDate(date, "article");

const basePath = "/writing";
const homePath = "/";
const pagePath = category
  ? `/writing/category/${writingCategorySlug(category)}`
  : basePath;
const pageUrl = canonicalUrl(pagePath);
const linkableEntries = entries.filter((entry) => entry.data.linkable !== false);

const seoTitle = category ? `${category} — Writing — Phuc Loc Nguyen` : "Writing — Phuc Loc Nguyen";

const seoDescription = category
  ? `Articles about ${category} by Phuc Loc Nguyen.`
  : "Essays, field stories, and reflections on marketing, career, and travel by Phuc Loc Nguyen.";

const writingSchema = collectionPageSchema({
  url: pageUrl,
  title: seoTitle,
  description: seoDescription,
  items: linkableEntries.map((entry) => ({
    name: entry.data.title,
    url: `${basePath}/${entry.slug}`,
    description: entry.data.description,
    image: (() => {
      const cover = resolveWritingCover(entry);
      return cover.kind === "fallback" ? undefined : cover.src;
    })(),
  })),
  breadcrumbId: `${pageUrl}#breadcrumbs`,
});

  return (
    <><WorkspacePage title={seoTitle} pageTitle="Writing" description={seoDescription} breadcrumbs={[
    { label: "Personal", href: homePath },
    { label: "Writing", href: category ? basePath : undefined },
    ...(category ? [{ label: category }] : []),
  ]} maxWidthVariant="default" currentPath={props.currentPath ?? "/"} schema={writingSchema}>
  <header className="page-header" data-scope-aok4mxfl="">
    <h1 className="page-title" data-scope-aok4mxfl="">{category || "Writing"}</h1>
    <p className="page-lead" data-scope-aok4mxfl="">
      {category
        ? `${entries.length} ${entries.length === 1 ? "article" : "articles"} in this topic.`
        : "Essays and notes on performance, curiosity, career building, and travel."}
    </p>
    {samplePreview && (
      <p className="writing-preview-note" data-scope-aok4mxfl="">
        {category ? "Sample content, created to preview the writing layout." : "Three sample articles, created to preview the writing layout."}
      </p>
    )}
  </header>

  {entries.length > 0 ? (
    <>
      <section className="writing-featured" aria-label="Featured articles" data-scope-aok4mxfl="">
        {featuredEntries.map((entry, index) => {
          const isLinkable = entry.data.linkable !== false;
          const resolved = resolveWritingCover(entry);
          // Articles with no manual or Pexels cover keep the existing curated fallbacks.
          const cover = resolved.kind === "fallback" ? { ...resolved, ...(featuredFallbacks[index] ?? {}) } : resolved;
          const sharesMotion = isLinkable && resolved.kind !== "fallback";
          return (
            <article key={index} className="writing-featured-card" data-vibe={resolved.kind === "fallback" ? undefined : entry.data.vibe} data-scope-aok4mxfl="">
              {isLinkable && <div className="writing-card-hover" aria-hidden="true" data-scope-aok4mxfl="" />}
              <div className="writing-featured-image" data-scope-aok4mxfl="">
                <ResponsiveImage src={cover.src} alt={cover.alt} width={720} height={405} widths={[320, 480, 720, 960]} srcset={cover.srcset} sizes="(max-width: 720px) calc(100vw - 32px), 50vw" loading={index === 0 ? "eager" : "lazy"} fetchpriority={index === 0 ? "high" : "auto"} data-motion-share={sharesMotion ? `writing-${entry.slug}` : undefined} style={coverStyle(cover, sharesMotion ? "view-transition-class: workspace-shared-image" : undefined)} data-scope-aok4mxfl="" />
              </div>
              <h2 data-scope-aok4mxfl="">
                {isLinkable ? (
                  <A href={`${basePath}/${entry.slug}`} className="writing-card-title-link" data-scope-aok4mxfl="">
                    <span className="writing-card-hit" aria-hidden="true" data-scope-aok4mxfl="" />
                    <span className="writing-card-title-text" data-scope-aok4mxfl="">{entry.data.title}</span>
                  </A>
                ) : (
                  <span className="writing-card-title-text" data-scope-aok4mxfl="">{entry.data.title}</span>
                )}
              </h2>
              <time dateTime={entry.data.date.toISOString()} data-scope-aok4mxfl="">{archiveDate(entry.data.date)}</time>
              {isLinkable && (
                <div className="writing-view-link" aria-hidden="true" data-scope-aok4mxfl="">
                  View post <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </div>
              )}
            </article>
          );
        })}
      </section>

      {timelineEntries.length > 0 && (
        <section className="writing-timeline" aria-label="More articles" data-scope-aok4mxfl="">
          {timelineEntries.map((entry, __key: number) => {
            const isLinkable = entry.data.linkable !== false;
            return (
              <article key={__key} className="writing-timeline-entry" data-scope-aok4mxfl="">
                <time dateTime={entry.data.date.toISOString()} data-scope-aok4mxfl="">{archiveDate(entry.data.date)}</time>
                <div className="writing-timeline-content" data-scope-aok4mxfl="">
                  {isLinkable && <div className="writing-card-hover" aria-hidden="true" data-scope-aok4mxfl="" />}
                  <h2 data-scope-aok4mxfl="">
                    {isLinkable ? (
                      <A href={`${basePath}/${entry.slug}`} className="writing-card-title-link" data-scope-aok4mxfl="">
                        <span className="writing-card-hit" aria-hidden="true" data-scope-aok4mxfl="" />
                        <span className="writing-card-title-text" data-scope-aok4mxfl="">{entry.data.title}</span>
                      </A>
                    ) : (
                      <span className="writing-card-title-text" data-scope-aok4mxfl="">{entry.data.title}</span>
                    )}
                  </h2>
                  <p data-scope-aok4mxfl="">{entry.data.description}</p>
                  {isLinkable && (
                    <div className="writing-view-link" aria-hidden="true" data-scope-aok4mxfl="">
                      View post <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </>
  ) : (
    <section className="writing-empty dash-prose" aria-labelledby="writing-empty-title" data-scope-aok4mxfl="">
      <h2 id="writing-empty-title" className="item-title" data-scope-aok4mxfl="">No posts yet.</h2>
      <p data-scope-aok4mxfl="">There aren’t any published articles here yet.</p>
      <p data-scope-aok4mxfl="">
        In the meantime, explore <A href="/work" data-scope-aok4mxfl="">selected work</A> or browse the <A href="/photos" data-scope-aok4mxfl="">photography archive</A>.
      </p>
    </section>
  )}
</WorkspacePage></>
  );
}
