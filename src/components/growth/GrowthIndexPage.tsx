import WorkspacePage from "@/components/shell/WorkspacePage";
import { GROWTH_PILLARS } from "../../data/growth-pillars";
import { getGrowthPlaybooks, getProjects } from "../../lib/content";
import { canonicalUrl, collectionPageSchema } from "../../lib/seo";
import { ChevronLeft, ChevronRight } from "../icons/phosphor";
import Heroicon from "../icons/Heroicon";
import ContributionSkyline from "../ui/contribution-skyline";
import A from "@/components/next/A";
import "./GrowthIndexPage.styles.css";
import GrowthIndexPageScript from "./GrowthIndexPage.script";

export default async function GrowthIndexPage(props: Record<string, any> & { children?: React.ReactNode; currentPath?: string }) {
const [projects, playbooks] = await Promise.all([
  getProjects(),
  getGrowthPlaybooks(),
]);

const projectBySlug = new Map(
  projects.map((p) => [
    p.slug,
    {
      ...p,
      brandName: p.client,
      href: `/work/${p.slug}`,
    },
  ]),
);

const clusters = GROWTH_PILLARS;
const growthPath = "/growth";
const growthUrl = canonicalUrl(growthPath);

const seoTitle = "Growth & Performance Marketing Hub — Phuc Loc Nguyen";
const seoDescription =
  "Practical growth systems, unit economics formulas, topic clusters, and field-tested case studies across Meta Ads, TikTok Shop, Google Ads, SEO, and CRO by Phuc Loc Nguyen.";

const growthSchema = collectionPageSchema({
  url: growthUrl,
  title: seoTitle,
  description: seoDescription,
  items: [
    ...clusters.map((pillar) => ({
      name: `${pillar.title} (${pillar.shortSubtitle})`,
      url: pillar.href,
      description: pillar.seoDescription,
    })),
    ...projects.map((p) => {
      const mapped = projectBySlug.get(p.slug)!;
      return {
        name: mapped.title,
        url: mapped.href,
        description: mapped.summary,
      };
    }),
    ...playbooks.map((pb) => ({
      name: pb.data.title,
      url: `/growth/${pb.slug}`,
      description: pb.data.summary,
    })),
  ],
  breadcrumbId: `${growthUrl}#breadcrumbs`,
});

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title={seoTitle} pageTitle="Growth Hub" description={seoDescription} breadcrumbs={[
    { label: "Workspace", href: "/" },
    { label: "Growth Hub" },
  ]} maxWidthVariant="default" schema={growthSchema}>
  <header className="page-header" data-scope-5wpbltlf="">
    <h1 className="page-title" data-scope-5wpbltlf="">Growth & Performance Marketing</h1>
    <p className="page-lead" data-scope-5wpbltlf="">
      Turning ad spend into real profit, not vanity metrics.
    </p>
  </header>

  <section className="page-section" aria-label="Contribution activity heatmap" data-scope-5wpbltlf="">
    <ContributionSkyline locale="en-US" title="Contribution activity · last 12 months" className="!border-0 !p-0" unit="activity" unitPlural="activities" palette="ocean" defaultView="2d" showToggle={false} showStats={false} orbit={false} footer="Hover a day or use the arrow keys to explore." seed={19} />
  </section>

  <section className="page-section" aria-labelledby="heading-clusters" data-scope-5wpbltlf="">
    <h2 id="heading-clusters" className="section-title" data-scope-5wpbltlf="">
      Five core topic clusters
    </h2>
    <div id="growth-clusters-track" className="growth-clusters-grid" tabIndex={0} role="region" aria-label="Topic clusters carousel" data-scope-5wpbltlf="">
      {clusters.map((cluster, __key: number) => (
        <article key={__key} id={cluster.id} className="dash-card growth-cluster-card" data-scope-5wpbltlf="">
          <div style={{"display":"flex","alignItems":"baseline","justifyContent":"space-between","gap":"8px"} as React.CSSProperties} data-scope-5wpbltlf="">
            <h3 className="growth-cluster-title" data-scope-5wpbltlf="">
              <A href={cluster.href} className="dash-link" data-scope-5wpbltlf="">
                {cluster.title}
              </A>
            </h3>
            <A href={cluster.href} className="dash-link" style={{"fontSize":"var(--text-caption)","color":"var(--dash-muted)","whiteSpace":"nowrap"} as React.CSSProperties} data-scope-5wpbltlf="">
              {cluster.href}
            </A>
          </div>
          <p style={{"margin":"-4px 0 4px","fontSize":"var(--text-caption)","color":"var(--dash-muted)","fontWeight":"500"} as React.CSSProperties} data-scope-5wpbltlf="">
            {cluster.shortSubtitle}
          </p>
          <p className="growth-cluster-summary" data-scope-5wpbltlf="">{cluster.summary}</p>
          <ul className="growth-topic-list" data-scope-5wpbltlf="">
            {cluster.topics.map((topic, __key: number) => (
              <li key={__key} data-scope-5wpbltlf="">
                <span className="dash-bullet" aria-hidden="true" data-scope-5wpbltlf="" />
                <span data-scope-5wpbltlf="">{topic}</span>
              </li>
            ))}
          </ul>
          <div className="growth-cluster-links" data-scope-5wpbltlf="">
            <span className="growth-cluster-links-label" data-scope-5wpbltlf="">
              Related case studies:
            </span>
            <div className="growth-cluster-links-row" data-scope-5wpbltlf="">
              {cluster.caseSlugs.map((slug, __key: number) => {
                const project = projectBySlug.get(slug);
                return project ? (
                  <A key={__key} href={project.href} className="dash-link growth-case-link" data-scope-5wpbltlf="">
                    <Heroicon name="link" variant="outline" size={14} className="growth-case-link-icon" />
                    <span data-scope-5wpbltlf="">{project.brandName}</span>
                  </A>
                ) : null;
              })}
            </div>
          </div>
        </article>
      ))}
    </div>
    <div className="growth-carousel-controls" aria-label="Topic clusters navigation" data-scope-5wpbltlf="">
      <button type="button" id="growth-carousel-prev" className="growth-carousel-btn" aria-label="Previous topic cluster" disabled data-scope-5wpbltlf="">
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
      <button type="button" id="growth-carousel-next" className="growth-carousel-btn" aria-label="Next topic cluster" data-scope-5wpbltlf="">
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  </section>

  {playbooks.length > 0 && (
    <section className="page-section page-section--divided" aria-labelledby="heading-playbooks" data-scope-5wpbltlf="">
      <h2 id="heading-playbooks" className="section-title" data-scope-5wpbltlf="">
        Published playbooks
      </h2>
      <div className="growth-playbooks-list" data-scope-5wpbltlf="">
        {playbooks.map((pb, __key: number) => (
          <article key={__key} className="dash-card growth-playbook-card" data-scope-5wpbltlf="">
            <h3 className="growth-cluster-title" data-scope-5wpbltlf="">
              <A href={`/growth/${pb.slug}`} className="dash-link" data-scope-5wpbltlf="">
                {pb.data.title}
              </A>
            </h3>
            <p className="growth-cluster-summary" data-scope-5wpbltlf="">{pb.data.summary}</p>
          </article>
        ))}
      </div>
    </section>
  )}

  <section className="page-section page-section--divided" aria-labelledby="heading-reference-library" data-scope-5wpbltlf="">
    <h2 id="heading-reference-library" className="section-title" data-scope-5wpbltlf="">
      Marketing metrics
    </h2>
    <div className="dash-card" style={{"padding":"16px 20px"} as React.CSSProperties} data-scope-5wpbltlf="">
      <h3 className="item-title" style={{"fontSize":"calc(var(--text-h4) + 3px)","margin":"0 0 6px"} as React.CSSProperties} data-scope-5wpbltlf="">
        <A href="/growth/metrics" className="dash-link growth-case-link" data-scope-5wpbltlf="">
          <Heroicon name="link" variant="outline" size={16} className="growth-case-link-icon" />
          <span data-scope-5wpbltlf="">Formula library: ROAS, MER, CAC & profit</span>
        </A>
      </h3>
      <p style={{"margin":"0","fontSize":"var(--text-body-sm)","lineHeight":"var(--leading-body)","color":"var(--dash-muted)"} as React.CSSProperties} data-scope-5wpbltlf="">
        Definitions, assumptions, and guardrails for key growth metrics.
      </p>
    </div>
  </section>
</WorkspacePage><GrowthIndexPageScript /></>
  );
}
