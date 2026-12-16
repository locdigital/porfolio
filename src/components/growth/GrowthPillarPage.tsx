import WorkspacePage from "@/components/shell/WorkspacePage";
import Heroicon from "../icons/Heroicon";
import { GROWTH_PILLARS, type GrowthPillar } from "../../data/growth-pillars";
import { getGrowthPlaybooks, getProjects } from "../../lib/content";
import { canonicalUrl, collectionPageSchema } from "../../lib/seo";
interface Props {
  pillar: GrowthPillar;
}
import A from "@/components/next/A";
import "./GrowthPillarPage.styles.css";

export default async function GrowthPillarPage(props: Props & { children?: React.ReactNode; currentPath?: string }) {
const { pillar } = props;

const [projects, allPlaybooks] = await Promise.all([
  getProjects(),
  getGrowthPlaybooks(),
]);

const projectBySlug = new Map(projects.map((p) => [p.slug, p]));
const relatedProjects = pillar.caseSlugs
  .map((slug) => projectBySlug.get(slug))
  .filter((p): p is NonNullable<typeof p> => Boolean(p))
  .map((p) => ({
    ...p,
    href: `/work/${p.slug}`,
  }));

const relatedPlaybooks = allPlaybooks.filter(
  (pb) => pb.data.topicCluster === pillar.id,
);

const siblingPillars = GROWTH_PILLARS.filter((item) => item.slug !== pillar.slug);
const pageUrl = canonicalUrl(pillar.href);

const pillarSchema = collectionPageSchema({
  url: pageUrl,
  title: pillar.seoTitle,
  description: pillar.seoDescription,
  items: [
    ...relatedProjects.map((p) => ({
      name: p.title,
      url: p.href,
      description: p.summary,
    })),
    ...relatedPlaybooks.map((pb) => ({
      name: pb.data.title,
      url: `/growth/${pb.slug}`,
      description: pb.data.summary,
    })),
  ],
  breadcrumbId: `${pageUrl}#breadcrumbs`,
});

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title={pillar.seoTitle} pageTitle={pillar.title} description={pillar.seoDescription} breadcrumbs={[
    { label: "Workspace", href: "/" },
    { label: "Growth Hub", href: "/growth" },
    { label: pillar.title },
  ]} maxWidthVariant="default" schema={pillarSchema}>
  <header className="page-header" data-scope-3ybkwush="">
    <p className="pillar-kicker" data-scope-3ybkwush="">{pillar.shortSubtitle}</p>
    <h1 className="page-title" data-scope-3ybkwush="">{pillar.title}</h1>
    <p className="page-lead" data-scope-3ybkwush="">{pillar.summary}</p>
  </header>

  {pillar.sections.length > 0 && (
    <section className="page-section" aria-labelledby="heading-pillar-frameworks" data-scope-3ybkwush="">
      <h2 id="heading-pillar-frameworks" className="section-title" data-scope-3ybkwush="">
        Core operating areas
      </h2>
      <div className="pillar-sections-grid" data-scope-3ybkwush="">
        {pillar.sections.map((section, __key: number) => (
          <article key={__key} className="dash-card pillar-section-card" data-scope-3ybkwush="">
            <h3 className="pillar-section-title" data-scope-3ybkwush="">{section.title}</h3>
            <p className="pillar-section-summary" data-scope-3ybkwush="">{section.summary}</p>
            <ul className="pillar-points-list" data-scope-3ybkwush="">
              {section.points.map((point, __key: number) => (
                <li key={__key} data-scope-3ybkwush="">
                  <span className="dash-bullet" aria-hidden="true" data-scope-3ybkwush="" />
                  <span data-scope-3ybkwush="">{point}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )}

  {pillar.guardrails.length > 0 && (
    <section className="page-section page-section--divided" aria-labelledby="heading-guardrails" data-scope-3ybkwush="">
      <h2 id="heading-guardrails" className="section-title" data-scope-3ybkwush="">
        Decision guardrails
      </h2>
      <div className="dash-card pillar-guardrails-card" data-scope-3ybkwush="">
        <ul className="pillar-points-list" data-scope-3ybkwush="">
          {pillar.guardrails.map((item, __key: number) => (
            <li key={__key} data-scope-3ybkwush="">
              <span className="dash-bullet" aria-hidden="true" data-scope-3ybkwush="" />
              <span data-scope-3ybkwush="">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )}

  {relatedPlaybooks.length > 0 && (
    <section className="page-section page-section--divided" aria-labelledby="heading-pillar-playbooks" data-scope-3ybkwush="">
      <h2 id="heading-pillar-playbooks" className="section-title" data-scope-3ybkwush="">
        Playbooks in this pillar
      </h2>
      <div className="pillar-links-grid" data-scope-3ybkwush="">
        {relatedPlaybooks.map((pb, __key: number) => (
          <A key={__key} href={`/growth/${pb.slug}`} className="dash-card pillar-link-card" data-scope-3ybkwush="">
            <h3 className="pillar-link-title" data-scope-3ybkwush="">{pb.data.title}</h3>
            <p className="pillar-link-summary" data-scope-3ybkwush="">{pb.data.summary}</p>
          </A>
        ))}
      </div>
    </section>
  )}

  {relatedProjects.length > 0 && (
    <section className="page-section page-section--divided" aria-labelledby="heading-pillar-cases" data-scope-3ybkwush="">
      <h2 id="heading-pillar-cases" className="section-title" data-scope-3ybkwush="">
        Related case studies
      </h2>
      <div className="pillar-links-grid" data-scope-3ybkwush="">
        {relatedProjects.map((project, __key: number) => (
          <A key={__key} href={project.href} className="dash-card pillar-link-card" data-scope-3ybkwush="">
            <span className="pillar-link-meta" data-scope-3ybkwush="">{project.client} · {project.year}</span>
            <h3 className="pillar-link-title" data-scope-3ybkwush="">{project.title}</h3>
            <p className="pillar-link-summary" data-scope-3ybkwush="">{project.summary}</p>
          </A>
        ))}
      </div>
    </section>
  )}

  <section className="page-section page-section--divided" aria-labelledby="heading-other-pillars" data-scope-3ybkwush="">
    <h2 id="heading-other-pillars" className="section-title" data-scope-3ybkwush="">
      Explore other Growth pillars
    </h2>
    <div className="pillar-nav-grid" data-scope-3ybkwush="">
      {siblingPillars.map((item, __key: number) => (
        <A key={__key} href={item.href} className="dash-card pillar-nav-card" data-scope-3ybkwush="">
          <div className="pillar-nav-top" data-scope-3ybkwush="">
            <span className="pillar-nav-title" data-scope-3ybkwush="">{item.title}</span>
            <Heroicon name="link" variant="outline" size={14} />
          </div>
          <span className="pillar-nav-sub" data-scope-3ybkwush="">{item.shortSubtitle}</span>
        </A>
      ))}
    </div>
  </section>
</WorkspacePage></>
  );
}
