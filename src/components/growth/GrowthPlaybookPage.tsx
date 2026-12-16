import type { CollectionEntry } from "@/lib/collections";
import WorkspacePage from "@/components/shell/WorkspacePage";
import { getProjects } from "../../lib/content";
import { articleSchema, canonicalUrl } from "../../lib/seo";
import Heroicon from "../icons/Heroicon";
interface Props {
  entry: CollectionEntry<"growth">;
}
import A from "@/components/next/A";

export default async function GrowthPlaybookPage(props: Props & { children?: React.ReactNode; currentPath?: string }) {
const { entry } = props;

const { Content } = await entry.render();
const projects = await getProjects();
const relatedProjects = projects
  .filter((p) => entry.data.relatedCaseStudies.includes(p.slug))
  .map((p) => ({
    ...p,
    href: `/work/${p.slug}`,
  }));

const pageUrl = canonicalUrl(`/growth/${entry.slug}`);
const publishedIso = entry.data.publishedAt.toISOString();
const modifiedIso = (entry.data.updatedAt ?? entry.data.publishedAt).toISOString();

const playbookSchema = articleSchema({
  url: pageUrl,
  title: entry.data.title,
  description: entry.data.summary,
  type: "TechArticle",
  datePublished: publishedIso,
  dateModified: modifiedIso,
  articleSection: entry.data.topicCluster,
  keywords: entry.data.keyMetrics,
});

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title={`${entry.data.title} — Growth Playbook — Phuc Loc Nguyen`} pageTitle={entry.data.title} description={entry.data.summary} ogType="article" datePublished={publishedIso} dateModified={modifiedIso} breadcrumbs={[
    { label: "Workspace", href: "/" },
    { label: "Growth Hub", href: "/growth" },
    { label: entry.data.title },
  ]} maxWidthVariant="reading" schema={playbookSchema}>
  <article className="dash-prose">
    <header className="page-header">
      <h1 className="page-title">{entry.data.title}</h1>
      <p className="page-lead">{entry.data.summary}</p>
      <p style={{"fontSize":"var(--text-caption)","color":"var(--dash-muted)","margin":"0"} as React.CSSProperties}>
        By{" "}
        <A href="/about" className="dash-link">
          {entry.data.author}
        </A>{" "}
        · Published{" "}
        <time dateTime={publishedIso}>
          {publishedIso.slice(0, 10)}
        </time>
        {entry.data.updatedAt && (
          <>
            {" "}· Updated{" "}
            <time dateTime={modifiedIso}>
              {modifiedIso.slice(0, 10)}
            </time>
          </>
        )}
      </p>
    </header>

    <section className="page-section">
      <h2 className="section-title">Problem & fit</h2>
      <p>{entry.data.problem}</p>
      {entry.data.suitableFor.length > 0 && (
        <div>
          <h3>Suitable for</h3>
          <ul>{entry.data.suitableFor.map((item, __key: number) => <li key={__key}>{item}</li>)}</ul>
        </div>
      )}
      {entry.data.notSuitableFor.length > 0 && (
        <div>
          <h3>Not suitable for</h3>
          <ul>{entry.data.notSuitableFor.map((item, __key: number) => <li key={__key}>{item}</li>)}</ul>
        </div>
      )}
    </section>

    <section className="page-section">
      <Content />
    </section>

    {entry.data.limitations.length > 0 && (
      <section className="page-section">
        <h2 className="section-title">Risks & limitations</h2>
        <ul>{entry.data.limitations.map((item, __key: number) => <li key={__key}>{item}</li>)}</ul>
      </section>
    )}

    {relatedProjects.length > 0 && (
      <section className="page-section">
        <h2 className="section-title">Related case studies</h2>
        <ul>
          {relatedProjects.map((p, __key: number) => (
            <li key={__key}>
              <A href={p.href} className="dash-link" style={{"display":"inline-flex","alignItems":"center","gap":"6px"} as React.CSSProperties}>
                <Heroicon name="link" variant="outline" size={14} />
                <span style={{"textDecoration":"underline","textDecorationColor":"var(--dash-underline, #858580)","textUnderlineOffset":"1px","textDecorationThickness":"0.5px"} as React.CSSProperties}>
                  {p.title}
                </span>
              </A>
            </li>
          ))}
        </ul>
      </section>
    )}
  </article>
</WorkspacePage></>
  );
}
