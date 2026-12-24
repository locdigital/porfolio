import WorkspacePage from "@/components/shell/WorkspacePage";
import { getProjects } from "../../lib/content";
import { ChevronRight } from "@/components/icons/f7";
import ResponsiveImage from "../ui/ResponsiveImage";
import { canonicalUrl, collectionPageSchema } from "../../lib/seo";
import A from "@/components/next/A";
import "./WorkIndexPage.styles.css";

export default async function WorkIndexPage(props: Record<string, any> & { children?: React.ReactNode; currentPath?: string }) {
const projects = await getProjects();
const brandNames: Record<string, string> = {
  sony: "SONY",
  playah: "PlayAh!",
  "workflow-space": "WorkFlow Space",
  "pops-worldwide": "POPS Worldwide",
  "tomato-childrens-home": "TOMATO Children's Home",
  "education-communities": "Đại Học Đừng Học Đại",
};

const enhancedProjects = projects.map((p) => {
  let category = "Performance";
  if (p.slug === "sony" || p.slug === "playah") category = "E-Commerce";
  else if (p.slug === "workflow-space") category = "Paid Media";
  else if (p.slug === "pops-worldwide") category = "SEO";
  else if (p.slug === "tomato-childrens-home") category = "Marketing 360";
  else if (p.slug === "education-communities") category = "Community";

  return {
    ...p,
    category,
    brandName: brandNames[p.slug] ?? p.client,
    href: `/work/${p.slug}`,
  };
});

const workUrl = canonicalUrl("/work");
const workSchema = collectionPageSchema({
  url: workUrl,
  title: "Work — Phuc Loc Nguyen",
  description:
    "Performance marketing case studies across SONY D2C marketing, PlayAh!, WorkFlow Space, POPS Worldwide, TOMATO Children's Home, and community-led education projects.",
  items: enhancedProjects.map((p) => ({
    name: p.title,
    url: p.href,
    description: p.summary,
    image: p.coverImage,
  })),
  breadcrumbId: `${workUrl}#breadcrumbs`,
});

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title="Work — Phuc Loc Nguyen" pageTitle="Work" description="Performance marketing case studies across SONY D2C marketing, PlayAh!, WorkFlow Space, POPS Worldwide, TOMATO Children's Home, and community-led education projects." breadcrumbs={[
    { label: "Workspace", href: "/" },
    { label: "Work" },
  ]} maxWidthVariant="default" schema={workSchema}>
  <header className="page-header" data-scope-nwze6xmz="">
    <h1 className="page-title" data-scope-nwze6xmz="">Work</h1>
    <p className="page-lead" data-scope-nwze6xmz="">
      Deep dives into D2C e-commerce, multi-channel paid acquisition, TikTok Shop GMV acceleration, technical SEO roadmaps, and community-led organic growth.
    </p>
  </header>

  <div id="projects-grid" className="projects-grid" data-scope-nwze6xmz="">
    {enhancedProjects.map((p, index) => (
      <article key={index} className="project-item" data-category={p.category} data-scope-nwze6xmz="">
        <div className="project-card-hover" aria-hidden="true" data-scope-nwze6xmz="" />

        {p.coverImage && (
          <div className="project-card-media" data-scope-nwze6xmz="">
            <ResponsiveImage src={p.coverImage} alt={p.title} width={640} height={360} widths={[320, 360, 480, 640, 720, 960]} sizes="(max-width: 768px) 85vw, (max-width: 1100px) 50vw, 33vw" className="project-card-img" loading={index === 0 ? "eager" : "lazy"} fetchpriority={index === 0 ? "high" : "auto"} data-scope-nwze6xmz="" />
          </div>
        )}

        <h2 className="item-title project-card-title" data-scope-nwze6xmz="">
          <A href={p.href} className="project-card-title-link" data-scope-nwze6xmz="">
            <span className="project-card-hit" aria-hidden="true" data-scope-nwze6xmz="" />
            <span className="project-card-title-text" data-motion-share={`work-${p.slug}`} data-scope-nwze6xmz="">{p.brandName}</span>
          </A>
        </h2>

        <p className="project-card-summary" data-scope-nwze6xmz="">
          {p.summary}
        </p>

        <div className="project-card-footer" aria-hidden="true" data-scope-nwze6xmz="">
          <span className="project-card-link" data-scope-nwze6xmz="">
            <span data-scope-nwze6xmz="">Read breakdown</span>
            <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
      </article>
    ))}
  </div>

</WorkspacePage></>
  );
}
