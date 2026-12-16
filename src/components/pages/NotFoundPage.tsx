import WorkspacePage from "@/components/shell/WorkspacePage";
import { getPhotoLocations } from "@/lib/content";
import {
  Home,
  Briefcase,
  ContactIcon,
  ArrowRight
} from "@/components/icons/phosphor";
import A from "@/components/next/A";

export default async function NotFoundPage(props: Record<string, any> & { children?: React.ReactNode }) {
const homePath = "/";
const workPath = "/work";
const contactPath = "/about";
const photosPath = "/photos";
const servicesPath = "/services";
const growthPath = "/growth";
const publishedLocations = await getPhotoLocations();
const galleryCount = publishedLocations.length;

  return (
    <><WorkspacePage currentPath="/404" title="404 · Page Not Found — Phuc Loc Nguyen" pageTitle="404 Not Found" description="The page you are looking for does not exist or has moved." breadcrumbs={[{ label: "404 Not Found" }]} maxWidthVariant="default" noindex={true}>
  <div style={{"padding":"var(--space-8) 0","maxWidth":"620px"} as React.CSSProperties}>
    
    <div style={{"marginBottom":"var(--space-3)"} as React.CSSProperties}>
      <span className="dash-tag" style={{"color":"var(--dash-danger)","background":"var(--dash-danger-soft)","fontWeight":"600"} as React.CSSProperties}>
        404 · Page Not Found
      </span>
    </div>

    
    <h1 className="page-title" style={{"marginBottom":"var(--space-3)"} as React.CSSProperties}>
      Hmm, this page doesn’t exist.
    </h1>
    <p className="page-lead" style={{"marginBottom":"var(--space-6)"} as React.CSSProperties}>
      The link you followed may be broken, or the document has been relocated in the workspace.
    </p>

    
    <div style={{"display":"flex","alignItems":"center","gap":"10px","flexWrap":"wrap","marginBottom":"var(--space-10)"} as React.CSSProperties}>
      <A href={homePath} className="dash-button dash-button--primary">
        <Home size={14} aria-hidden="true" />
        <span>Return to overview</span>
      </A>
      <A href={workPath} className="dash-button dash-button--secondary">
        <Briefcase size={14} aria-hidden="true" />
        <span>Explore work</span>
      </A>
      <A href={contactPath} className="dash-button dash-button--ghost">
        <ContactIcon size={14} aria-hidden="true" />
        <span>Contact me</span>
      </A>
    </div>

    
    <div className="dash-card" style={{"padding":"16px"} as React.CSSProperties}>
      <h2 className="item-title" style={{"fontSize":"var(--text-micro)","textTransform":"uppercase","letterSpacing":"var(--tracking-caps)","color":"var(--dash-muted)","marginBottom":"12px"} as React.CSSProperties}>
        Suggested documents
      </h2>
      <ul style={{"listStyle":"none","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"8px"} as React.CSSProperties}>
        <li>
          <A href={workPath} className="dash-link" style={{"fontSize":"var(--text-body-sm)","fontWeight":"500","display":"inline-flex","alignItems":"center","gap":"4px"} as React.CSSProperties}>
            <span>Work (6 case studies)</span>
            <ArrowRight size={13} aria-hidden="true" />
          </A>
        </li>
        <li>
          <A href={growthPath} className="dash-link" style={{"fontSize":"var(--text-body-sm)","fontWeight":"500","display":"inline-flex","alignItems":"center","gap":"4px"} as React.CSSProperties}>
            <span>Growth Hub & Performance Marketing Formulas</span>
            <ArrowRight size={13} aria-hidden="true" />
          </A>
        </li>
        <li>
          <A href={servicesPath} className="dash-link" style={{"fontSize":"var(--text-body-sm)","fontWeight":"500","display":"inline-flex","alignItems":"center","gap":"4px"} as React.CSSProperties}>
            <span>Services & Retainers (6 modular capabilities)</span>
            <ArrowRight size={13} aria-hidden="true" />
          </A>
        </li>
        <li>
          <A href={photosPath} className="dash-link" style={{"fontSize":"var(--text-body-sm)","fontWeight":"500","display":"inline-flex","alignItems":"center","gap":"4px"} as React.CSSProperties}>
            <span>Photography ({galleryCount} travel galleries)</span>
            <ArrowRight size={13} aria-hidden="true" />
          </A>
        </li>
      </ul>
    </div>
  </div>
</WorkspacePage></>
  );
}
