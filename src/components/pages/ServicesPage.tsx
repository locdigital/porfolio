import WorkspacePage from "@/components/shell/WorkspacePage";
import FeaturedSectionStats from "../ui/featured-section-stats";
import { serviceColors } from "../../data/service-colors";
import { ArrowUpRight, Check } from "../icons/phosphor";
import { canonicalUrl, serviceItemsSchema } from "../../lib/seo";
import { styleAttr } from "@/lib/jsx-helpers";
import A from "@/components/next/A";
import "./ServicesPage.styles.css";
import ServicesPageScript from "./ServicesPage.script";

export default function ServicesPage(props: Record<string, any> & { children?: React.ReactNode; currentPath?: string }) {
const enServices = [
  {
    id: "01",
    category: "Performance Marketing",
    title: "Performance Ads & Attribution",
    metric: "4.2x Avg ROAS",
    summary:
      "Acquisition scaling and CAC reduction across Meta, Google Search/PMax, and TikTok Ads supported by server-side CAPI and attribution modeling.",
    tags: ["Meta Ads", "Google Ads", "TikTok Ads", "GA4 Server-Side", "Looker Studio"],
    checklist: [
      "Custom tracking Pixel & Server-Side Conversions API (CAPI) integration.",
      "Full-funnel ad structure on Google (Search/PMax), Meta, and TikTok.",
      "Attribution audit & GA4 measurement event standardization.",
      "Automated weekly performance reporting dashboards via Looker Studio.",
    ],
  },
  {
    id: "02",
    category: "Social Seeding",
    title: "Organic Seeding & Advocacy",
    metric: "85% Trust Index",
    summary:
      "Authentic peer discussion seeding across high-intent communities, sentiment management, and micro-influencer advocacy.",
    tags: ["Forum Seeding", "Reddit & Facebook", "Sentiment Mgmt", "KOC Booking"],
    checklist: [
      "Natural conversation angles across Reddit, Facebook groups, and tech forums.",
      "Niche community monitoring & proactive brand sentiment control.",
      "Brand credibility reinforcement through authentic micro-KOCs.",
      "Crisis response scripts and community moderation guidelines.",
    ],
  },
  {
    id: "03",
    category: "Brand Marketing",
    title: "Strategic Brand Positioning",
    metric: "100% Alignment",
    summary:
      "Core brand positioning, tone-of-voice frameworks, and visual identity guidelines to differentiate in crowded digital markets.",
    tags: ["Market Positioning", "Messaging Maps", "Visual Styleguides", "Tone of Voice"],
    checklist: [
      "Brand voice guideline & copy architecture handbook.",
      "Market positioning audit & Unique Value Proposition (UVP) design.",
      "Campaign narrative planning & launch messaging roadmaps.",
      "Harmonized typography, color palettes, and visual systems.",
    ],
  },
  {
    id: "04",
    category: "E-Commerce Growth",
    title: "DTC Storefront Optimization",
    metric: "+28% Conversion",
    summary:
      "Storefront UX refinement and retention funnel architecture to maximize Average Order Value (AOV) and customer lifetime value (LTV).",
    tags: ["Shopify CRO", "Cart Funnel", "Klaviyo CRM", "Catalog Feed"],
    checklist: [
      "Sliding Cart Drawer & dynamic checkout optimization (CRO).",
      "Automated customer lifecycle email nurturing via Klaviyo CRM.",
      "Optimized product catalog feeds for TikTok Shop & Meta Shopping.",
      "E-commerce drop-off analysis and checkout funnel diagnostics.",
    ],
  },
  {
    id: "05",
    category: "Web Development",
    title: "Headless Web Engineering",
    metric: "100/100 Speed",
    summary:
      "Ultra-fast responsive static websites built on Next.js and React, achieving perfect Google Lighthouse scores and strict technical SEO.",
    tags: ["Next.js Framework", "React & TS", "Keystatic CMS", "Core Web Vitals"],
    checklist: [
      "Headless static website deployment on the modern Next.js framework.",
      "Interactive fluid UI with lightweight micro-animations.",
      "Complete technical SEO meta tags, automatic sitemaps, and JSON-LD schema.",
      "Intuitive headless CMS integration for seamless content updates.",
    ],
  },
  {
    id: "06",
    category: "Growth Automation",
    title: "AI Funnels & Growth Automation",
    metric: "95% Automation",
    summary:
      "Eliminating manual marketing operations and scaling lead acquisition through CRM workflows, webhook syncs, and AI content engines.",
    tags: ["Make.com", "Zapier", "AI Scripting", "CRM Flows", "Programmatic SEO"],
    checklist: [
      "Automated multi-channel lead routing to CRM with instant alerts.",
      "AI-driven content optimization & programmatic SEO workflows.",
      "Database synchronization and automated reporting via webhooks.",
      "Multi-branch automated email sequence logic.",
    ],
  },
];

const services = enServices.map((item, idx) => ({
  ...item,
  ...serviceColors[idx],
}));

const pricingPlans = [
  {
    title: "Advocacy Seeding Retainer",
    category: "Awareness & Community",
    monthlyPrice: "$2,490",
    projectPrice: "$6,900",
    popular: false,
    description:
      "Ideal for brands wanting authentic peer discussion, forum presence, and community sentiment control.",
    deliverables: [
      "Weekly organic seeding threads & discussion moderation",
      "Reddit, Facebook groups & tech forum monitoring",
      "Dedicated campaign engineer & sentiment alerts",
      "Creator & KOC content briefs and angles mapping",
      "Weekly screenshot & link reporting",
      "Competitor movement tracking",
    ],
  },
  {
    title: "Full-Funnel Growth Retainer",
    category: "Scale & Performance",
    monthlyPrice: "$4,990",
    projectPrice: "$12,500",
    popular: true,
    description:
      "Comprehensive end-to-end performance engine connecting paid media, TikTok Shop, landing pages, and attribution.",
    deliverables: [
      "End-to-end management of Meta, Google & TikTok Ads",
      "Server-side CAPI & GA4 measurement setup via GTM Server",
      "Weekly automated Looker Studio performance dashboard",
      "Landing page CRO audits and diagnostic fixes",
      "KOC/Creator briefing & weekly creative testing roadmap",
      "Strict CAC guardrails & spend discipline",
      "Monthly executive growth briefing",
    ],
  },
  {
    title: "Headless Web Engineering",
    category: "Code & SEO",
    monthlyPrice: "$3,800",
    projectPrice: "$7,500",
    popular: false,
    description:
      "Bespoke Next.js/React website build engineered for extreme speed, Core Web Vitals, and effortless CMS editing.",
    deliverables: [
      "Custom responsive Next.js & React website architecture",
      "Headless CMS integration for effortless client editing",
      "100/100 Google Lighthouse Core Web Vitals optimization",
      "Full Technical SEO & JSON-LD schema configuration",
      "Integrated analytics, pixel, and conversion event tagging",
      "4 weeks dedicated post-launch support and warranty",
    ],
  },
];

const collaborationLogos = [
  { name: "Framer", role: "Web Experience", initials: "Fr", logo: "https://cdn.simpleicons.org/framer/111111" },
  { name: "Recraft", role: "AI Visual Design", initials: "Rc", logo: "https://www.google.com/s2/favicons?domain=recraft.ai&sz=128" },
  { name: "Higgsfield", role: "AI Motion", initials: "Hi", logo: "https://www.google.com/s2/favicons?domain=higgsfield.ai&sz=128" },
  { name: "Freepik", role: "Creative Assets", initials: "Fp", logo: "https://cdn.simpleicons.org/freepik/1273EB" },
  { name: "Figma", role: "Interface Design", initials: "Fi", logo: "https://cdn.simpleicons.org/figma/F24E1E" },
  { name: "Kittl", role: "Brand Design", initials: "Ki", logo: "https://www.google.com/s2/favicons?domain=kittl.com&sz=128" },
  { name: "Adobe", role: "Creative Suite", initials: "Ad", logo: "https://www.google.com/s2/favicons?domain=adobe.com&sz=128" },
  { name: "Lovart", role: "AI Design Agent", initials: "Lo", logo: "https://www.google.com/s2/favicons?domain=lovart.ai&sz=128" },
  { name: "Lottie Files", role: "Motion Assets", initials: "Lf", logo: "https://cdn.simpleicons.org/lottiefiles/00DDB3" },
  { name: "Relume", role: "Wireframes", initials: "Rl", logo: "https://www.google.com/s2/favicons?domain=relume.io&sz=128" },
  { name: "Spline", role: "3D Web", initials: "Sp", logo: "https://www.google.com/s2/favicons?domain=spline.design&sz=128" },
  { name: "Wix Studio", role: "Web Platform", initials: "Wx", logo: "https://cdn.simpleicons.org/wix/0C6EFC" },
  { name: "Webflow", role: "No-code Build", initials: "Wf", logo: "https://cdn.simpleicons.org/webflow/146EF5" },
  { name: "Canva", role: "Creative Design", initials: "Ca", logo: "https://www.google.com/s2/favicons?domain=canva.com&sz=128" },
  { name: "OpenAI", role: "AI Operations", initials: "AI", logo: "https://www.google.com/s2/favicons?domain=openai.com&sz=128" },
  { name: "Runway", role: "AI Video", initials: "Rw", logo: "https://www.google.com/s2/favicons?domain=runwayml.com&sz=128" },
];

const servicesUrl = canonicalUrl("/services");
const servicesSchemas = serviceItemsSchema(
  services.map((s) => ({
    name: s.title,
    category: s.category,
    description: s.summary,
    url: servicesUrl,
  })),
);

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title="Services & Retainers — Phuc Loc Nguyen" pageTitle="Services" description="Performance ads, TikTok Shop acceleration, DTC CRO, headless web development, and AI marketing automation services." breadcrumbs={[
    { label: "Workspace", href: "/" },
    { label: "Services" },
  ]} maxWidthVariant="default" schema={servicesSchemas}>
  
  <header className="page-header" data-scope-5mxqktn2="">
    <h1 className="page-title" data-scope-5mxqktn2="">Services & Capabilities</h1>
    <p className="page-lead" data-scope-5mxqktn2="">
      Connecting paid media, organic trust, analytics, technical SEO, and headless web engineering into one measurable growth engine.
    </p>
  </header>

  <section className="page-section" aria-label="Portfolio metrics" data-scope-5mxqktn2="">
    <FeaturedSectionStats />
  </section>

  
  <section className="page-section" aria-labelledby="heading-capabilities" data-scope-5mxqktn2="">
    <div className="capabilities-heading-row" data-scope-5mxqktn2="">
      <h2 id="heading-capabilities" className="section-title" data-scope-5mxqktn2="">
        Modular capabilities (6 offerings)
      </h2>
      <div className="capabilities-nav" aria-label="Navigate capabilities" data-scope-5mxqktn2="">
        <button className="capabilities-nav-button" type="button" data-capabilities-previous="" aria-label="View previous capability" data-scope-5mxqktn2="">
          <svg viewBox="0 0 20 20" aria-hidden="true" data-scope-5mxqktn2="">
            <path d="m12.5 4.5-5.5 5.5 5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" data-scope-5mxqktn2="" />
          </svg>
        </button>
        <button className="capabilities-nav-button" type="button" data-capabilities-next="" aria-label="View next capability" data-scope-5mxqktn2="">
          <svg viewBox="0 0 20 20" aria-hidden="true" data-scope-5mxqktn2="">
            <path d="m7.5 4.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" data-scope-5mxqktn2="" />
          </svg>
        </button>
      </div>
    </div>

    <div className="services-grid" data-capabilities-scroller="" tabIndex={0} aria-label="Modular capabilities. Scroll horizontally to view all six offerings." data-scope-5mxqktn2="">
      {services.map((s, __key: number) => (
        <article key={__key} className="dash-card service-capability-card" style={styleAttr(`--service-color: ${s.color}; --service-soft: ${s.soft}; --service-border: ${s.border}; --service-ink: ${s.ink};`)} data-scope-5mxqktn2="">
          <div data-scope-5mxqktn2="">
            <div className="service-card-header" data-scope-5mxqktn2="">
              <span className="dash-tag service-category-pill" data-scope-5mxqktn2="">{s.category}</span>
              <span className="service-card-id" data-scope-5mxqktn2="">{s.id}</span>
            </div>

            <h3 className="item-title service-card-title" data-scope-5mxqktn2="">
              {s.title}
            </h3>

            <p className="content-description service-card-summary" data-scope-5mxqktn2="">
              {s.summary}
            </p>

            
            <div className="dash-card-nested-block service-scope-block" data-scope-5mxqktn2="">
              <div className="service-scope-heading" data-scope-5mxqktn2="">
                Scope & deliverables
              </div>
              <ul className="service-scope-list" data-scope-5mxqktn2="">
                {s.checklist.map((item, __key: number) => (
                  <li key={__key} className="service-scope-item" data-scope-5mxqktn2="">
                    <span className="dash-bullet" aria-hidden="true" data-scope-5mxqktn2="" />
                    <span data-scope-5mxqktn2="">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            
            <div className="service-tags-row" data-scope-5mxqktn2="">
              {s.tags.map((t, __key: number) => (
                <span key={__key} className="dash-tag service-tech-tag" data-scope-5mxqktn2="">{t}</span>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  </section>

  
  <section className="page-section" aria-labelledby="heading-pricing" data-scope-5mxqktn2="">
    <div className="pricing-heading-row" data-scope-5mxqktn2="">
      <h2 id="heading-pricing" className="pricing-section-title" data-scope-5mxqktn2="">
        Pricing plans & retainers
      </h2>
      <div className="capabilities-nav" aria-label="Navigate pricing plans" data-scope-5mxqktn2="">
        <button className="capabilities-nav-button" type="button" data-pricing-previous="" aria-label="View previous plan" data-scope-5mxqktn2="">
          <svg viewBox="0 0 20 20" aria-hidden="true" data-scope-5mxqktn2="">
            <path d="m12.5 4.5-5.5 5.5 5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" data-scope-5mxqktn2="" />
          </svg>
        </button>
        <button className="capabilities-nav-button" type="button" data-pricing-next="" aria-label="View next plan" data-scope-5mxqktn2="">
          <svg viewBox="0 0 20 20" aria-hidden="true" data-scope-5mxqktn2="">
            <path d="m7.5 4.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" data-scope-5mxqktn2="" />
          </svg>
        </button>
      </div>
    </div>
    <p className="pricing-section-desc" data-scope-5mxqktn2="">
      Dedicated monthly retainers for ongoing growth acceleration or fixed-scope engineering packages.
    </p>

    <div className="pricing-grid" data-pricing-scroller="" tabIndex={0} aria-label="Pricing plans. Scroll horizontally to view every plan." data-scope-5mxqktn2="">
      {pricingPlans.map((plan, __key: number) => (
        <article key={__key} className={`pricing-card ${plan.popular ? "pricing-card--recommended" : ""}`} data-scope-5mxqktn2="">
          
          <div className="pricing-meta-row" data-scope-5mxqktn2="">
            <span className="pricing-category" data-scope-5mxqktn2="">{plan.category}</span>
            {plan.popular && (
              <span className="pricing-recommended-badge" data-scope-5mxqktn2="">
                Recommended
              </span>
            )}
          </div>

          
          <h3 className="pricing-plan-title" data-scope-5mxqktn2="">
            {plan.title}
          </h3>

          
          <div className="pricing-price-block" data-scope-5mxqktn2="">
            <div className="pricing-monthly-row" data-scope-5mxqktn2="">
              <span className="pricing-amount" data-scope-5mxqktn2="">{plan.monthlyPrice}</span>
              <span className="pricing-interval" data-scope-5mxqktn2="">/ month</span>
            </div>
            <div className="pricing-fixed-scope" data-scope-5mxqktn2="">
              {`or ${plan.projectPrice} fixed scope`}
            </div>
          </div>

          
          <hr className="pricing-divider" data-scope-5mxqktn2="" />

          
          <p className="pricing-description" data-scope-5mxqktn2="">
            {plan.description}
          </p>

          
          <ul className="pricing-features" data-scope-5mxqktn2="">
            {plan.deliverables.map((item, __key: number) => (
              <li key={__key} className="pricing-feature-item" data-scope-5mxqktn2="">
                <span className="pricing-check-icon-wrap" aria-hidden="true" data-scope-5mxqktn2="">
                  <Check size={13} strokeWidth={2.2} />
                </span>
                <span className="pricing-feature-text" data-scope-5mxqktn2="">{item}</span>
              </li>
            ))}
          </ul>

          
          <div className="pricing-action-wrap" data-scope-5mxqktn2="">
            <A href={`mailto:hi@loc.digital?subject=${encodeURIComponent(`Inquiry: ${plan.title}`)}`} className={`pricing-btn ${plan.popular ? "pricing-btn--primary" : "pricing-btn--secondary"}`} data-scope-5mxqktn2="">
              <span data-scope-5mxqktn2="">Book retainer</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </A>
          </div>
        </article>
      ))}
    </div>
  </section>

  
  <section className="page-section" aria-labelledby="heading-partners" data-scope-5mxqktn2="">
    <h2 id="heading-partners" className="section-title" data-scope-5mxqktn2="">
      Creative tooling collaboration
    </h2>
    <p style={{"fontSize":"var(--text-body-sm)","color":"var(--dash-muted)","margin":"0 0 16px"} as React.CSSProperties} data-scope-5mxqktn2="">
      Brand, web, AI creative, motion, and interface systems built with a modern toolkit across strategy, production, and launch.
    </p>

    <div className="partners-marquee-container" aria-label="Creative tooling collaboration logos" data-scope-5mxqktn2="">
      <div className="partners-marquee-track" data-scope-5mxqktn2="">
        {[0, 1].map((groupIndex, __key: number) => (
          <div key={__key} className="partners-marquee-group" aria-hidden={groupIndex === 1 ? "true" : undefined} data-scope-5mxqktn2="">
            {collaborationLogos.map((p, __key: number) => (
              <div key={__key} className="dash-card partner-card" data-scope-5mxqktn2="">
                {p.logo ? (
                  <img src={p.logo} alt={groupIndex === 0 ? p.name : ""} className="partner-logo" loading="lazy" decoding="async" data-scope-5mxqktn2="" />
                ) : (
                  <span className="partner-wordmark" aria-hidden="true" data-scope-5mxqktn2="">
                    {p.initials}
                  </span>
                )}
                <div className="partner-meta" data-scope-5mxqktn2="">
                  <div className="partner-name" data-scope-5mxqktn2="">
                    {p.name}
                  </div>
                  <div className="partner-role" data-scope-5mxqktn2="">
                    {p.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  </section>
</WorkspacePage><ServicesPageScript /></>
  );
}
