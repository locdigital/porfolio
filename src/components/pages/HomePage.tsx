import WorkspacePage from "@/components/shell/WorkspacePage";
import { PERSON_ID, canonicalUrl, pageSchema } from "../../lib/seo";
import { styleAttr } from "@/lib/jsx-helpers";
import "./HomePage.styles.css";

export default function HomePage(props: Record<string, any> & { children?: React.ReactNode; currentPath?: string }) {
const homeUrl = canonicalUrl("/");

const homeSchema = pageSchema({
  url: homeUrl,
  title: "Phuc Loc Nguyen — Performance Marketing & Travel Photography",
  description:
    "Phuc Loc Nguyen (Loc / Henry) workspace: performance marketing frameworks, TikTok Shop GMV scaling, paid media case studies, and first-hand travel photography across Vietnam and Southeast Asia.",
  type: "WebPage",
  mainEntity: { "@id": PERSON_ID },
});

const experienceHighlights: Array<{
  company: string;
  logo: string;
  logoBg: string;
  logoFit: string;
  logoScale: number;
  role: string;
  period: string;
  focus: string;
  preview?: string;
}> = [
  {
    company: "SONY",
    logo: "/assets/logos/opt/logo-sony.webp",
    logoBg: "#000000",
    logoFit: "contain",
    logoScale: 1.55,
    role: "SONY D2C Marketing",
    period: "2025 — 2026",
    focus: "Direct-to-consumer marketing, e-commerce operations, Adobe Analytics, A/B testing, and CRM coordination.",
  },
  {
    company: "PlayAh!",
    logo: "/assets/logos/opt/logo-playah.webp",
    logoBg: "#f7f7f7",
    logoFit: "contain",
    logoScale: 1.9,
    role: "Performance Senior Executive",
    period: "2024 — 2026",
    focus: "TikTok Shop GMV acceleration, creator affiliate network, and automated retention.",
    // Hover preview (desktop only, decorative): the project's own mockup, resized.
    preview: "/images/work-mockups-premium/preview/02-playah-water-splash-560.webp",
  },
  {
    company: "Asia Strategic Holdings",
    logo: "/assets/logos/opt/logo-asia-strategic.webp",
    logoBg: "#ffffff",
    logoFit: "contain",
    logoScale: 0.92,
    role: "Performance Marketing",
    period: "2025 — 2026",
    focus: "Growth marketing, customer acquisition modeling, and multi-channel attribution.",
  },
  {
    company: "POPS Worldwide",
    logo: "/assets/logos/opt/logo-pops.webp",
    logoBg: "#ea500e",
    logoFit: "cover",
    logoScale: 1.35,
    role: "SEO Executive",
    period: "2022 — 2023",
    focus: "Technical SEO roadmap scaling organic traffic to 2.5M MAU across regional platforms.",
    preview: "/images/work-mockups-premium/preview/04-pops-blue-studio-560.webp",
  },
];

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title="Phuc Loc Nguyen — Workspace" pageTitle="Overview" description="Phuc Loc Nguyen (Loc / Henry) workspace: scaling multi-channel paid media, TikTok Shop GMV, unit economics, SEO, and first-hand travel photography across Vietnam and Southeast Asia." breadcrumbs={[{ label: "Overview" }]} maxWidthVariant="default" schema={homeSchema}>
  <header className="page-header" data-motion-reveal="" data-scope-2t2anx6e="">
    <div style={{"maxWidth":"76ch"} as React.CSSProperties} data-scope-2t2anx6e="">
      <h1 className="page-title" style={{"marginBottom":"var(--space-1)"} as React.CSSProperties} data-scope-2t2anx6e="">Phuc Loc Nguyen</h1>
      <div style={{"fontSize":"var(--text-body-sm)","lineHeight":"var(--leading-compact)","color":"var(--dash-muted)","marginBottom":"var(--space-3)","display":"flex","alignItems":"center","gap":"8px","flexWrap":"wrap"} as React.CSSProperties} data-scope-2t2anx6e="">
        <span style={{"fontWeight":"500"} as React.CSSProperties} data-scope-2t2anx6e="">Senior Performance Marketing Executive</span>
      </div>
      <p className="page-lead" style={{"margin":"0"} as React.CSSProperties} data-scope-2t2anx6e="">
        I design and scale full-funnel digital acquisition engines—connecting paid media, TikTok Shop GMV acceleration, attribution modeling, and fast web experiences to turn marketing investments into sustainable revenue.
      </p>
    </div>
  </header>

  <section className="page-section home-experience-section" aria-labelledby="heading-experience" data-motion-reveal="" data-scope-2t2anx6e="">
    <div className="section-header-row" data-scope-2t2anx6e="">
      <h2 id="heading-experience" className="section-title" style={{"margin":"0"} as React.CSSProperties} data-scope-2t2anx6e="">Work</h2>
    </div>

    <div className="home-experience-list" style={{"borderTop":"var(--dash-border-width, 1px) solid var(--dash-border)"} as React.CSSProperties} data-scope-2t2anx6e="">
      {experienceHighlights.map((exp, __key: number) => (
        <div key={__key} className="dash-row home-exp-row" data-preview-src={exp.preview} data-scope-2t2anx6e="">
          <div className="home-exp-logo" style={styleAttr(`background: ${exp.logoBg};`)} aria-hidden="true" data-scope-2t2anx6e="">
            <img src={exp.logo} alt="" width="44" height="44" loading="lazy" decoding="async" style={styleAttr(`object-fit: ${exp.logoFit}; transform: scale(${exp.logoScale});`)} data-scope-2t2anx6e="" />
          </div>
          <div className="home-exp-body" data-scope-2t2anx6e="">
            <div className="home-exp-head" data-scope-2t2anx6e="">
              <h3 className="item-title home-exp-company" data-scope-2t2anx6e="">
                {exp.company}
              </h3>
              <span className="home-exp-period" data-scope-2t2anx6e="">
                {exp.period}
              </span>
            </div>
            <div className="home-exp-role" data-scope-2t2anx6e="">
              {exp.role}
            </div>
            <div className="content-description home-exp-focus" data-scope-2t2anx6e="">
              {exp.focus}
            </div>
          </div>
        </div>
      ))}
    </div>
  </section>
</WorkspacePage></>
  );
}
