import WorkspacePage from "@/components/shell/WorkspacePage";
import { getProjects, type ProjectData } from "../../lib/content";
import BeforeAfterPerformance from "../ui/BeforeAfterPerformance";
import ShowcasePassGate from "../ui/ShowcasePassGate";
import BrandPositioningFeed from "../ui/BrandPositioningFeed";
import MediaPlanSection from "../ui/MediaPlanSection";
import PlayahResults from "../ui/PlayahResults";
import { articleSchema, canonicalUrl } from "../../lib/seo";
interface Props {
  project: ProjectData;
}
import A from "@/components/next/A";
import "./WorkDetailPage.styles.css";

export default async function WorkDetailPage(props: Props & { children?: React.ReactNode; currentPath?: string }) {
const { project } = props;

const allProjects = await getProjects();
const otherProjects = allProjects
  .filter((p) => p.slug !== project.slug)
  .slice(0, 3)
  .map((p) => ({
    ...p,
    href: `/work/${p.slug}`,
  }));

const descriptionParagraphs = Array.isArray(project.description)
  ? project.description
  : project.description
      .split(/\n{2,}/)
      .map((paragraph: string) => paragraph.trim())
      .filter(Boolean);

let comparisonData: any = null;

if (project.slug === "playah") {
  comparisonData = {
    badge: "",
    heading: "From Static Brand Awareness to +10x TikTok Shop GMV",
    description:
      "Multi-layered comparison: scaling TikTok Shop GMV from 122M VND in July to 1.41B VND in August 2025 while maintaining ROAS > 10.",
    categoryLabel: "TikTok Shop Acceleration",
    beforeLabel: "Baseline (Jul 2025)",
    afterLabel: "Scaled Engine (Aug 2025)",
    beforeImage: {
      src: "/images/playah/playah-before.webp",
      alt: "PlayAh! TikTok Shop Revenue & GMV baseline before optimization (July 2025: 122M VND GMV, 125.8M VND revenue)",
    },
    afterImage: {
      src: "/images/playah/playah-after.webp",
      alt: "PlayAh! TikTok Shop Revenue & GMV after optimization (August 2025: 1.41B VND GMV, 1.46B VND revenue)",
    },
    beforePanel: {
      eyebrow: "Initial Phase",
      title: "Isolated Ad Spend",
      description:
        "Static Facebook ad sets without automated affiliate seeding, erratic CPA, and unintegrated conversion tracking.",
      metrics: [
        { label: "Monthly GMV", value: "122M" },
        { label: "Blended ROAS", value: "1.8x" },
        { label: "Affiliate Creators", value: "None" },
      ],
    },
    afterPanel: {
      eyebrow: "Optimized Phase",
      title: "1B+ / Month System",
      description:
        "Automated TikTok Shop affiliate engine + Meta conversion funnels maintaining >10 ROAS across product catalogs.",
      metrics: [
        { label: "Monthly GMV", value: "1.41B" },
        { label: "Blended ROAS", value: "> 10x" },
        { label: "Affiliate GMV", value: "65%" },
      ],
    },
    highlights: [
      {
        id: "affiliate-seeding",
        title: "Direct Affiliate Seeding",
        description: "Hundreds of creator samples routed automatically based on category GMV potential.",
      },
      {
        id: "server-tracking",
        title: "Server-Side Tracking",
        description: "Meta CAPI + TikTok Events API deduplication for near 100% purchase attribution.",
      },
    ],
  };
}

const caseUrl = canonicalUrl(`/work/${project.slug}`);
const caseTags = [...(project.tools ?? []), ...(project.skills ?? [])];
const caseSchema = articleSchema({
  url: caseUrl,
  title: project.title,
  description: project.summary,
  type: "CreativeWork",
  image: project.coverImage || undefined,
  articleSection: "Case Study",
  keywords: caseTags,
  datePublished: project.publishedAt,
  dateModified: project.updatedAt,
});

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title={`${project.title} | Case Study — Phuc Loc Nguyen`} pageTitle={project.title} description={project.summary} ogImage={project.coverImage || undefined} ogImageAlt={`${project.title} — case study by Phuc Loc Nguyen`} ogType="article" datePublished={project.publishedAt} dateModified={project.updatedAt} breadcrumbs={[
    { label: "Workspace", href: "/" },
    { label: "Work", href: "/work" },
    { label: project.title },
  ]} maxWidthVariant="default" schema={caseSchema}>
  <header className="page-header" data-scope-tlsdybhy="">
    <h1 className="page-title" data-scope-tlsdybhy=""><span data-motion-share={`work-${project.slug}`} data-scope-tlsdybhy="">{project.title}</span></h1>
    <p className="page-lead project-summary" data-scope-tlsdybhy="">{project.summary}</p>

    <div className="project-properties" role="list" aria-label="Project properties" data-scope-tlsdybhy="">
      <div className="project-property" role="listitem" data-scope-tlsdybhy="">
        <span className="project-property-label" data-scope-tlsdybhy="">Role</span>
        <span className="project-property-value project-property-value--strong" data-scope-tlsdybhy="">{project.role}</span>
      </div>
      <div className="project-property" role="listitem" data-scope-tlsdybhy="">
        <span className="project-property-label" data-scope-tlsdybhy="">Timeline</span>
        <span className="project-property-value" data-scope-tlsdybhy="">{project.year}</span>
      </div>
      <div className="project-property" role="listitem" data-scope-tlsdybhy="">
        <span className="project-property-label" data-scope-tlsdybhy="">Client / Platform</span>
        <span className="project-property-value" data-scope-tlsdybhy="">{project.client}</span>
      </div>
    </div>
  </header>

  {comparisonData && (
    <section className="page-section" aria-label="Performance comparison" data-scope-tlsdybhy="">
      <h2 className="section-title" data-scope-tlsdybhy="">Performance breakdown</h2>
      <p style={{"fontSize":"var(--text-body)","lineHeight":"var(--leading-body)","color":"var(--dash-muted)","margin":"0 0 var(--space-4)"} as React.CSSProperties} data-scope-tlsdybhy="">
        {comparisonData.description}
      </p>

      <BeforeAfterPerformance {...comparisonData} />
    </section>
  )}

  {project.slug === "playah" && <PlayahResults />}

  <section className="page-section work-narrative-section" aria-labelledby="heading-narrative" data-scope-tlsdybhy="">
    <h2 id="heading-narrative" className="section-title" data-scope-tlsdybhy="">
      Context, strategy & execution
    </h2>

    <div className="dash-prose work-narrative-prose" data-scope-tlsdybhy="">
      {descriptionParagraphs.map((para, __key: number) => (
        <p key={__key} data-scope-tlsdybhy="">{para}</p>
      ))}
    </div>

    {caseTags.length > 0 && (
      <div className="work-taxonomy-block" data-scope-tlsdybhy="">
        <div className="work-tags-row" aria-label="Tools and capabilities applied" data-scope-tlsdybhy="">
          {caseTags.map((tag: string, __key: number) => (
            <span key={__key} className="dash-tag" data-scope-tlsdybhy="">{tag}</span>
          ))}
        </div>
      </div>
    )}
  </section>

  {project.slug === "workflow-space" && <MediaPlanSection />}

  {project.slug === "workflow-space" && (
    <section className="page-section" aria-label="Brand positioning and visual identity" data-scope-tlsdybhy="">
      <BrandPositioningFeed />
    </section>
  )}

  {project.password && (
    <ShowcasePassGate id={project.slug} password={project.password} />
  )}

  <section className="page-section page-section--divided more-work-section" aria-labelledby="heading-more-work" data-scope-tlsdybhy="">
    <div style={{"display":"flex","alignItems":"baseline","justifyContent":"space-between","marginBottom":"var(--space-4)"} as React.CSSProperties} data-scope-tlsdybhy="">
      <h2 id="heading-more-work" className="section-title" style={{"margin":"0"} as React.CSSProperties} data-scope-tlsdybhy="">
        More case studies
      </h2>
      <A href="/work" className="dash-link" style={{"fontSize":"var(--text-body-sm)"} as React.CSSProperties} data-scope-tlsdybhy="">
        View directory →
      </A>
    </div>

    <div className="more-work-grid" data-scope-tlsdybhy="">
      {otherProjects.map((op, __key: number) => (
        <div key={__key} className="folder-item" data-scope-tlsdybhy="">
          <A href={op.href} className="folder-wrapper" aria-label={`Open case study folder: ${op.title}`} data-scope-tlsdybhy="">
            <div className="folder" data-folder-surface="" data-scope-tlsdybhy="">
              <div className="folder-back" aria-hidden="true" data-scope-tlsdybhy="" />
              <div className="folder-front" aria-hidden="true" data-scope-tlsdybhy="" />
            </div>

            <div className="folder-caption" data-scope-tlsdybhy="">
              <span className="folder-title" data-scope-tlsdybhy="">{op.title}</span>
            </div>
          </A>
        </div>
      ))}
    </div>
  </section>
</WorkspacePage></>
  );
}
