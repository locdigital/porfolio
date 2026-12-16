import WorkspacePage from "@/components/shell/WorkspacePage";
import ResponsiveImage from "../ui/ResponsiveImage";
import "../../styles/article-grids.css";
import "../../styles/writing-vibes.css";
import type { WritingEntry } from "../../lib/writing";
import { formatDate } from "../../lib/i18n";
import { articleSchema, canonicalUrl } from "../../lib/seo";
import { coverStyle, resolveWritingCover } from "../../lib/writing-cover";
interface Props {
  entry: WritingEntry;
}
import { classList } from "@/lib/jsx-helpers";
import A from "@/components/next/A";
import "./WritingDetailPage.styles.css";
import WritingDetailPageScript from "./WritingDetailPage.script";

export default async function WritingDetailPage(props: Props & { children?: React.ReactNode; currentPath?: string }) {
const { entry } = props;
const { Content, headings } = await entry.render();
const tocHeadings = headings.filter((h) => h.depth === 2 || h.depth === 3);
const hasToc = tocHeadings.length > 0;

const formattedDate = formatDate(entry.data.date, "article");
const postPath = `/writing/${entry.slug}`;
const postUrl = canonicalUrl(postPath);
const publishedIso = entry.data.date.toISOString();
const modifiedIso = (entry.data.updatedAt ?? entry.data.date).toISOString();
// Manual or Pexels cover; the fallback is only used on archive cards, never as the article hero/OG image.
const resolvedCover = resolveWritingCover(entry);
const cover = resolvedCover.kind === "fallback" ? undefined : resolvedCover;
const coverUrl = cover ? new URL(cover.src, "https://loc.digital").href : undefined;

const postSchema = articleSchema({
  url: postUrl,
  title: entry.data.title,
  description: entry.data.description,
  type: "BlogPosting",
  image: coverUrl,
  datePublished: publishedIso,
  dateModified: modifiedIso,
  articleSection: entry.data.category,
});

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title={`${entry.data.title} — Writing — Phuc Loc Nguyen`} pageTitle="Writing" description={entry.data.description} ogImage={coverUrl} ogImageAlt={cover?.alt || entry.data.title} ogType="article" datePublished={publishedIso} dateModified={modifiedIso} breadcrumbs={[
    { label: "Personal", href: "/" },
    { label: "Writing", href: "/writing" },
    { label: entry.data.title },
  ]} schema={postSchema}>
  <div className="writing-article-shell" data-vibe={entry.data.vibe} data-scope-su54l6xw="">
    <article className={classList(["writing-article", hasToc && "writing-article--with-toc"])} data-scope-su54l6xw="">
      <header className="writing-article-header" data-scope-su54l6xw="">
        <h1 className="page-title" data-scope-su54l6xw="">{entry.data.title}</h1>
        <time dateTime={publishedIso} className="writing-article-date" data-scope-su54l6xw="">
          <span className="writing-article-date-bar" aria-hidden="true" data-scope-su54l6xw="" />
          <span className="writing-article-date-text" data-scope-su54l6xw="">{formattedDate}</span>
        </time>
        <p className="page-lead" data-scope-su54l6xw="">{entry.data.description}</p>
      </header>

      {hasToc && (
        <aside className="formula-toc-aside" aria-label="Article table of contents" data-scope-su54l6xw="">
          <nav className="formula-toc" aria-label="Article table of contents" data-writing-toc="" data-scope-su54l6xw="">
            <ol className="formula-toc-list" data-scope-su54l6xw="">
              {tocHeadings.map((h, index) => (
                <li key={index} data-scope-su54l6xw="">
                  <A href={`#${h.slug}`} className={classList([
                      "formula-toc-link",
                      h.depth === 3 && "is-subhead",
                      index === 0 && "is-active",
                    ])} data-toc-link={h.slug} aria-current={index === 0 ? "location" : undefined} data-scope-su54l6xw="">
                    <span className="formula-toc-dot" aria-hidden="true" data-scope-su54l6xw="" />
                    <span data-scope-su54l6xw="">{h.text}</span>
                  </A>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      )}

      <div className="writing-article-body" data-scope-su54l6xw="">
        {cover && (
          <figure className="writing-cover" data-scope-su54l6xw="">
            <div className="writing-cover-media" data-scope-su54l6xw="">
              <ResponsiveImage src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} widths={[640, 750, 828, 1080, 1200, 1600]} srcset={cover.srcset} sizes="(min-width: 768px) 42rem, 100vw" loading="eager" fetchpriority="high" data-motion-share={`writing-${entry.slug}`} style={coverStyle(cover, "view-transition-class: workspace-shared-image")} data-scope-su54l6xw="" />
            </div>
            {cover.caption && <figcaption data-scope-su54l6xw="">{cover.caption}</figcaption>}
          </figure>
        )}

        <div className="writing-prose" data-scope-su54l6xw="">
          <Content />
        </div>
      </div>
    </article>
  </div>
</WorkspacePage><WritingDetailPageScript /></>
  );
}
