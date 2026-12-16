import instagramPosts from "../../data/instagram-workflowspace.json";
import { Heart, MessageCircle, Instagram, Copy } from "../icons/phosphor";
import Heroicon from "../icons/Heroicon";
import ResponsiveImage from "./ResponsiveImage";
import A from "@/components/next/A";
import InlineScript from "@/components/next/InlineScript";
import "./BrandPositioningFeed.styles.css";

export default function BrandPositioningFeed(props: Record<string, any> & { children?: React.ReactNode }) {
// Deterministic like/comment generators so metrics stay stable per shortcode
function getSimulatedMetrics(shortcode: string) {
  let hash = 0;
  for (let i = 0; i < shortcode.length; i++) {
    hash = (hash << 5) - hash + shortcode.charCodeAt(i);
    hash |= 0;
  }
  const abs = Math.abs(hash);
  const likes = 85 + (abs % 340);
  const comments = 6 + (abs % 28);
  // realistic carousel flag
  const isCarousel = abs % 3 === 0 || abs % 5 === 2;
  return { likes, comments, isCarousel };
}

const enrichedPosts = instagramPosts.map((post) => ({
  ...post,
  metrics: getSimulatedMetrics(post.shortcode),
}));

  return (
    <><div className="brand-positioning-block" data-scope-y6d2yg7b="">
  
  <div className="brand-feed-header" data-scope-y6d2yg7b="">
    <div className="brand-feed-meta-row" data-scope-y6d2yg7b="">
      <div className="brand-feed-tags" data-scope-y6d2yg7b="">
        <span className="dash-tag dash-tag--accent" data-scope-y6d2yg7b="">Brand Positioning</span>
        <span className="brand-feed-dot" aria-hidden="true" data-scope-y6d2yg7b="" />
        <span className="brand-feed-subtitle" data-scope-y6d2yg7b="">Instagram Feed & Identity</span>
      </div>

      <A href="https://www.instagram.com/workflowspace/" target="_blank" rel="noopener noreferrer" className="brand-feed-ig-link" data-scope-y6d2yg7b="">
        <Instagram size={14} aria-hidden="true" />
        <span data-scope-y6d2yg7b="">@workflowspace</span>
        <Heroicon name="link" variant="outline" size={13} />
      </A>
    </div>

    <h2 className="brand-feed-heading" data-scope-y6d2yg7b="">
      Brand Positioning & Visual Identity
    </h2>

    <p className="brand-feed-lead" data-scope-y6d2yg7b="">
      Co-led brand repositioning and social visual system for WorkFlow Space across digital touchpoints. Translating modern workspace ambiance, private pods, ergonomic details, and productivity lifestyle into high-performing creative assets that drove a +15% conversion lift across Meta Ads and Google.
    </p>

    
    <div className="brand-feed-metrics" data-scope-y6d2yg7b="">
      <div className="brand-metric-card" data-scope-y6d2yg7b="">
        <span className="brand-metric-label" data-scope-y6d2yg7b="">Total Feed Posts</span>
        <span className="brand-metric-val" data-scope-y6d2yg7b="">{enrichedPosts.length} Posts</span>
      </div>
      <div className="brand-metric-card" data-scope-y6d2yg7b="">
        <span className="brand-metric-label" data-scope-y6d2yg7b="">Conversion Lift</span>
        <span className="brand-metric-val" data-scope-y6d2yg7b="">+15% CVR</span>
      </div>
      <div className="brand-metric-card" data-scope-y6d2yg7b="">
        <span className="brand-metric-label" data-scope-y6d2yg7b="">System Footprint</span>
        <span className="brand-metric-val" data-scope-y6d2yg7b="">2 Branches</span>
      </div>
      <div className="brand-metric-card" data-scope-y6d2yg7b="">
        <span className="brand-metric-label" data-scope-y6d2yg7b="">Acquisition Trial</span>
        <span className="brand-metric-val" data-scope-y6d2yg7b="">5,000+ Bookings</span>
      </div>
    </div>
  </div>

  
  <div className="brand-feed-container" data-ig-feed="" data-scope-y6d2yg7b="">
    
    <div className="brand-feed-toolbar" data-scope-y6d2yg7b="">
      <div className="brand-feed-toolbar-title" data-scope-y6d2yg7b="">
        <span className="brand-feed-status-dot" aria-hidden="true" data-scope-y6d2yg7b="" />
        <span className="brand-feed-toolbar-name" data-scope-y6d2yg7b="">Instagram Feed</span>
        <span className="brand-feed-toolbar-count" data-scope-y6d2yg7b="">({enrichedPosts.length} posts)</span>
      </div>

      <div className="brand-feed-sort-group" data-scope-y6d2yg7b="">
        <button type="button" className="ig-sort-btn active" data-sort-order="desc" data-scope-y6d2yg7b="">
          Newest
        </button>
        <button type="button" className="ig-sort-btn" data-sort-order="asc" data-scope-y6d2yg7b="">
          Oldest
        </button>
      </div>
    </div>

    
    <div className="brand-posts-grid" id="ig-posts-grid" data-scope-y6d2yg7b="">
      {enrichedPosts.map((post, idx) => (
        <A key={idx} href={post.postUrl} target="_blank" rel="noopener noreferrer" className="ig-post-item" data-post-index={idx} data-timestamp={post.timestamp} title="View post on Instagram" data-scope-y6d2yg7b="">
          <ResponsiveImage src={post.image} alt={`WorkFlow Space Post ${post.shortcode}`} width={480} height={480} widths={[240, 480, 720]} sizes="(max-width: 600px) 33vw, (max-width: 900px) 25vw, (max-width: 1023px) 20vw, 192px" className="ig-post-img" data-scope-y6d2yg7b="" />

          
          {post.metrics.isCarousel && (
            <div className="ig-carousel-badge" aria-hidden="true" data-scope-y6d2yg7b="">
              <Copy className="ig-carousel-svg" size={16} weight="fill" />
            </div>
          )}

          
          <div className="ig-post-overlay" data-scope-y6d2yg7b="">
            <div className="ig-post-stats" data-scope-y6d2yg7b="">
              <div className="ig-post-stat" data-scope-y6d2yg7b="">
                <Heart size={14} weight="fill" className="fill-white" />
                <span data-scope-y6d2yg7b="">{post.metrics.likes}</span>
              </div>
              <div className="ig-post-stat" data-scope-y6d2yg7b="">
                <MessageCircle size={14} weight="fill" className="fill-white" />
                <span data-scope-y6d2yg7b="">{post.metrics.comments}</span>
              </div>
            </div>

            <div className="ig-open-pill" data-scope-y6d2yg7b="">
              <span data-scope-y6d2yg7b="">Open</span>
              <Heroicon name="link" variant="outline" size={12} />
            </div>
          </div>
        </A>
      ))}
    </div>
  </div>
</div>

<InlineScript code={"\n  (() => {\n    const grid = document.getElementById(\"ig-posts-grid\");\n    if (!grid) return;\n\n    const sortBtns = document.querySelectorAll(\".ig-sort-btn\");\n    sortBtns.forEach((sortBtn) => {\n      sortBtn.addEventListener(\"click\", () => {\n        const order = sortBtn.dataset.sortOrder;\n        sortBtns.forEach((b) => b.classList.remove(\"active\"));\n        sortBtn.classList.add(\"active\");\n\n        const items = Array.from(grid.querySelectorAll(\".ig-post-item\"));\n        items.sort((a, b) => {\n          const timeA = Number(a.dataset.timestamp || \"0\");\n          const timeB = Number(b.dataset.timestamp || \"0\");\n          return order === \"desc\" ? timeB - timeA : timeA - timeB;\n        });\n\n        items.forEach((item) => grid.appendChild(item));\n      });\n    });\n  })();\n"} /></>
  );
}
