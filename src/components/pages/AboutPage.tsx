import WorkspacePage from "@/components/shell/WorkspacePage";
import ResponsiveImage from "../ui/ResponsiveImage";
import { PERSON_ID, canonicalUrl, pageSchema } from "../../lib/seo";
import A from "@/components/next/A";
import "./AboutPage.styles.css";

export default function AboutPage(props: Record<string, any> & { children?: React.ReactNode; currentPath?: string }) {
const aboutUrl = canonicalUrl("/about");
const aboutSchema = pageSchema({
  url: aboutUrl,
  title: "About — Phuc Loc Nguyen",
  description:
    "About Phuc Loc Nguyen (Loc / Henry): performance marketing, growth strategy, travel photography, trekking, and the work behind loc.digital.",
  type: "ProfilePage",
  mainEntity: { "@id": PERSON_ID },
  breadcrumbId: `${aboutUrl}#breadcrumbs`,
});

const aboutParagraphs = [
  "I’m Loc, also known as Henry. Born in My Tho and now based in Sai Gon, I work in digital media, bringing together creative thinking, performance marketing, and data.",
  "I started on social media in ninth grade and was selling Facebook pages by the end of high school, learning marketing before I knew its name. Graphic Design at Arena and Digital Marketing at FPT University later gave those skills some structure.",
  "Since then, I’ve worked across entertainment, education, coworking, and FMCG, growing TikTok Shop businesses and running campaigns on Google, Meta, and TikTok. I start with one question, what’s holding growth back, then work on the creative, the campaigns, and what happens after the click. Lately that includes AI tools and vibe-coded websites.",
  "Outside work, I take photos, cycle, plan treks, and spend too much time on my desk setup. Photography started with framing scenes between my fingers as a kid; now it’s my reason to travel slowly and notice more.",
];

  return (
    <><WorkspacePage currentPath={props.currentPath ?? "/"} title="About — Phuc Loc Nguyen" pageTitle="About" description="About Phuc Loc Nguyen (Loc / Henry): digital media, performance marketing, creative strategy, photography, trekking, and the work behind the portfolio." breadcrumbs={[
    { label: "Workspace", href: "/" },
    { label: "About" },
  ]} maxWidthVariant="default" pageType="ProfilePage" ogType="profile" schema={aboutSchema}>
  <header className="page-header" data-scope-kcwciaab="">
    <h1 id="about-heading" className="page-title" data-scope-kcwciaab="">Hey, Loc (aka Henry) here!</h1>
    <p className="page-lead" data-scope-kcwciaab="">A little more about me.</p>
  </header>
  <div className="about-layout" data-scope-kcwciaab="">
    <article className="about-story" aria-labelledby="about-heading" data-scope-kcwciaab="">
      <div className="about-prose" data-scope-kcwciaab="">
        {aboutParagraphs.map((paragraph, __key: number) => <p key={__key} data-scope-kcwciaab="">{paragraph}</p>)}
      </div>
      <nav className="about-socials" aria-label="Find me online" data-scope-kcwciaab="">
        <ul role="list" className="about-socials-list" data-scope-kcwciaab="">
          <li className="about-social-item" data-scope-kcwciaab="">
            <A href="https://www.instagram.com/henrygoodkid" target="_blank" rel="noopener noreferrer" data-scope-kcwciaab="">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="about-social-icon" data-scope-kcwciaab="">
                <path d="M12 3c-2.444 0-2.75.01-3.71.054-.959.044-1.613.196-2.185.418A4.412 4.412 0 0 0 4.51 4.511c-.5.5-.809 1.002-1.039 1.594-.222.572-.374 1.226-.418 2.184C3.01 9.25 3 9.556 3 12s.01 2.75.054 3.71c.044.959.196 1.613.418 2.185.23.592.538 1.094 1.039 1.595.5.5 1.002.808 1.594 1.038.572.222 1.226.374 2.184.418C9.25 20.99 9.556 21 12 21s2.75-.01 3.71-.054c.959-.044 1.613-.196 2.185-.419a4.412 4.412 0 0 0 1.595-1.038c.5-.5.808-1.002 1.038-1.594.222-.572.374-1.226.418-2.184.044-.96.054-1.267.054-3.711s-.01-2.75-.054-3.71c-.044-.959-.196-1.613-.419-2.185A4.412 4.412 0 0 0 19.49 4.51c-.5-.5-1.002-.809-1.594-1.039-.572-.222-1.226-.374-2.184-.418C14.75 3.01 14.444 3 12 3Zm0 1.622c2.403 0 2.688.009 3.637.052.877.04 1.354.187 1.67.31.421.163.72.358 1.036.673.315.315.51.615.673 1.035.123.317.27.794.31 1.671.043.95.052 1.234.052 3.637s-.009 2.688-.052 3.637c-.04.877-.187 1.354-.31 1.67-.163.421-.358.72-.673 1.036a2.79 2.79 0 0 1-1.035.673c-.317.123-.794.27-1.671.31-.95.043-1.234.052-3.637.052s-2.688-.009-3.637-.052c-.877-.04-1.354-.187-1.67-.31a2.789 2.789 0 0 1-1.036-.673 2.79 2.79 0 0 1-.673-1.035c-.123-.317-.27-.794-.31-1.671-.043-.95-.052-1.234-.052-3.637s.009-2.688.052-3.637c.04-.877.187-1.354.31-1.67.163-.421.358-.72.673-1.036.315-.315.615-.51 1.035-.673.317-.123.794-.27 1.671-.31.95-.043 1.234-.052 3.637-.052Z" data-scope-kcwciaab="" />
                <path d="M12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm0-7.622a4.622 4.622 0 1 0 0 9.244 4.622 4.622 0 0 0 0-9.244Zm5.884-.182a1.08 1.08 0 1 1-2.16 0 1.08 1.08 0 0 1 2.16 0Z" data-scope-kcwciaab="" />
              </svg>
              <span data-scope-kcwciaab="">Instagram · @henrygoodkid</span>
            </A>
          </li>
          <li className="about-social-item" data-scope-kcwciaab="">
            <A href="https://www.linkedin.com/in/phucloc" target="_blank" rel="noopener noreferrer" data-scope-kcwciaab="">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="about-social-icon" data-scope-kcwciaab="">
                <path d="M18.335 18.339H15.67v-4.177c0-.996-.02-2.278-1.39-2.278-1.389 0-1.601 1.084-1.601 2.205v4.25h-2.666V9.75h2.56v1.17h.035c.358-.674 1.228-1.387 2.528-1.387 2.7 0 3.2 1.778 3.2 4.091v4.715zM7.003 8.575a1.546 1.546 0 01-1.548-1.549 1.548 1.548 0 111.547 1.549zm1.336 9.764H5.666V9.75H8.34v8.589zM19.67 3H4.329C3.593 3 3 3.58 3 4.297v15.406C3 20.42 3.594 21 4.328 21h15.338C20.4 21 21 20.42 21 19.703V4.297C21 3.58 20.4 3 19.666 3h.003z" data-scope-kcwciaab="" />
              </svg>
              <span data-scope-kcwciaab="">Connect on LinkedIn</span>
            </A>
          </li>
          <li className="about-social-item about-social-email" data-scope-kcwciaab="">
            <A href="mailto:hi@loc.digital" data-scope-kcwciaab="">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="about-social-icon about-social-icon--stroke" data-scope-kcwciaab="">
                <rect x="3" y="5" width="18" height="14" rx="2.5" data-scope-kcwciaab="" />
                <path d="m3.75 6.75 7.2 5.2a1.8 1.8 0 0 0 2.1 0l7.2-5.2" data-scope-kcwciaab="" />
              </svg>
              <span data-scope-kcwciaab="">hi@loc.digital</span>
            </A>
          </li>
        </ul>
      </nav>
    </article>

    <aside className="about-sidebar" aria-label="Photo and contact links" data-scope-kcwciaab="">
      <div className="about-photo" data-scope-kcwciaab="">
        <ResponsiveImage src="/images/about-photographer.png" alt="Pixel-art illustration of a photographer surrounded by greenery and pink blossoms" width={1024} height={1536} widths={[480, 768, 1024]} sizes="(max-width: 768px) 228px, 420px" quality={86} priority={true} decoding="async" data-scope-kcwciaab="" />
      </div>
    </aside>
  </div>
</WorkspacePage></>
  );
}
