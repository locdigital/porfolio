/** Snapshot of the sample media plan sheet "Media plan mẫu - Khai trương coworking" (2026-12-24). Illustrative figures, not client data. */
export const TOTAL_BUDGET_M = 500;

export interface PlanCampaign {
  channel: string;
  name: string;
  goal: string;
  /** Share of the total budget, in percent. */
  share: number;
  /** Forecast leads; null when the campaign has no lead target. */
  leads: number | null;
}

export const campaigns: PlanCampaign[] = [
  { channel: "TikTok", name: "Awareness", goal: "Awareness", share: 10, leads: null },
  { channel: "TikTok", name: "Website booking", goal: "Leads", share: 8, leads: 229 },
  { channel: "Meta", name: "Awareness", goal: "Awareness", share: 7, leads: null },
  { channel: "Meta", name: "Lead form", goal: "Leads", share: 22, leads: 917 },
  { channel: "Meta", name: "Website booking", goal: "Leads", share: 12, leads: 400 },
  { channel: "Meta", name: "Retargeting", goal: "Leads", share: 9, leads: 495 },
  { channel: "Google", name: "Brand search", goal: "Leads", share: 2, leads: 200 },
  { channel: "Google", name: "Coworking search", goal: "Leads", share: 10, leads: 333 },
  { channel: "Google", name: "Office and meeting room search", goal: "Leads", share: 5, leads: 143 },
  { channel: "Google", name: "Performance Max", goal: "Leads", share: 10, leads: 300 },
  { channel: "Reserve", name: "Optimization reserve", goal: "Flexible", share: 5, leads: null },
];

export const weeks = [
  { label: "Week 1", days: 7, budgetM: 95.25, focus: "Check tracking, open awareness, test creative" },
  { label: "Week 2", days: 7, budgetM: 120.75, focus: "Cut weak ads, raise retargeting as audiences grow" },
  { label: "Week 3", days: 7, budgetM: 136.75, focus: "Move budget and reserve to the best CPL" },
  { label: "Week 4", days: 9, budgetM: 147.25, focus: "Push the opening offer, close leads, report" },
];

/** Half of the leads qualify and half of those visit, so 25% of leads come for a trial; 20% of trials become customers. */
const QUALIFIED_RATE = 0.5;
const VISIT_RATE = 0.5;
const CUSTOMER_RATE = 0.2;
/** Average revenue per customer over the first three months, in million VND. */
const CUSTOMER_REVENUE_M = 6;

function forecast(label: string, leads: number) {
  const trials = Math.round(Math.round(leads * QUALIFIED_RATE) * VISIT_RATE);
  const customers = Math.round(trials * CUSTOMER_RATE);
  const roas = Math.round(((customers * CUSTOMER_REVENUE_M) / TOTAL_BUDGET_M) * 10) / 10;
  return { label, leads, trials, customers, roas };
}

export const scenarios = [forecast("Conservative", 2011), forecast("Base", 3017), forecast("Strong", 3855)];

export interface PlanTable {
  title: string;
  columns: string[];
  rows: string[][];
}

export interface PlanDetail {
  title: string;
  tables: PlanTable[];
}

/** CPL limits, relative to each campaign's planned CPL. */
export const CPL_ALERT = 1.3;
export const CPL_PAUSE = 1.6;

export const planDetails: PlanDetail[] = [
  {
    title: "Targeting",
    tables: [
      {
        title: "Campaign setup",
        columns: ["Campaign", "Audience", "Area", "Placement", "Optimize for"],
        rows: [
          ["TikTok awareness", "Ages 22–35, interested in startups, freelancing and tech", "Go Vap, District 8 and nearby districts", "TikTok feed", "Video views"],
          ["TikTok website booking", "Broad, ages 22–38, excluding existing leads", "HCMC, priority around the branches", "TikTok feed", "Booking form submissions"],
          ["Meta awareness", "Broad, ages 22–40", "7 km around each branch", "Reels, Stories, Feed", "ThruPlay"],
          ["Meta lead form", "Broad, plus lookalikes of past customers", "10 km around each branch", "Automatic", "Lead form, higher-quality leads"],
          ["Meta website booking", "Freelancers, small business owners, remote workers", "10 km around each branch", "Automatic", "Website booking event"],
          ["Meta retargeting", "50% video viewers, page engagers, 30-day site visitors, excluding existing leads", "HCMC", "Feed, Stories, Messenger", "Leads or bookings"],
          ["Brand search", "People searching the brand name", "HCMC", "Google Search", "Bookings, calls"],
          ["Coworking search", "People searching for coworking or a place to work", "HCMC, higher bids around the branches", "Google Search", "Bookings, calls"],
          ["Office and meeting room search", "Small businesses, teams of 3–10", "Districts around the two branches", "Google Search", "Bookings, calls"],
          ["Performance Max", "Signals from past customers and converting keywords", "HCMC", "All Google inventory", "Bookings, excluding brand keywords"],
        ],
      },
      {
        title: "Google Search keyword groups",
        columns: ["Group", "Sample keywords (Vietnamese)", "Match type"],
        rows: [
          ["Brand", "brand name, brand name + gò vấp, brand name + quận 8", "Exact, phrase"],
          ["Coworking", "coworking gò vấp, coworking quận 8, chỗ ngồi làm việc theo ngày, không gian làm việc chung", "Phrase, exact"],
          ["Office and meeting room", "thuê văn phòng nhỏ gò vấp, văn phòng chia sẻ, thuê phòng họp theo giờ", "Phrase"],
          ["Negative keywords", "tuyển dụng, việc làm, miễn phí, thanh lý, mặt bằng kinh doanh, nhà nguyên căn", "Negative"],
        ],
      },
    ],
  },
  {
    title: "Creative",
    tables: [
      {
        title: "31 ad variations",
        columns: ["Campaign", "Idea", "Variations", "Format", "Opening line", "Call to action"],
        rows: [
          ["TikTok awareness", "Tour of the new space", "3", "Vertical video, 15–30s", "Go Vap just got a new place to work like this", "See the address"],
          ["TikTok awareness", "A freelancer's working day", "3", "Vertical video, 20–40s", "Try skipping the cafe for a day", "See more"],
          ["TikTok website booking", "Cafe vs. coworking", "2", "Vertical video, 15–30s", "How much do you spend on coffee each month just to have a seat?", "Book a trial"],
          ["Meta awareness", "Two branch openings", "2", "Reels, square video", "A new place to work, close to home", "Learn more"],
          ["Meta lead form", "Day and month plans", "3", "Carousel", "Pick a plan for the exact days you need", "Get advice"],
          ["Meta lead form", "Branch amenities", "3", "Video, static image", "Wifi, meeting rooms, call booths: it's all here", "Get advice"],
          ["Meta website booking", "Try before you rent", "3", "Video, carousel", "Sit here first, then decide", "Book now"],
          ["Meta retargeting", "Opening offer", "2", "Static image", "The opening offer ends soon", "Keep the offer"],
          ["Meta retargeting", "Customer stories", "2", "Short video, image", "Why they chose to work here", "Book now"],
          ["Google Search", "Ads by keyword group", "6", "Responsive search ads", "Coworking in Go Vap, book a seat today", "Call or book"],
          ["Performance Max", "Asset group for each branch", "2", "Images, video, headlines", "A workspace near you", "Book"],
        ],
      },
    ],
  },
  {
    title: "Measurement",
    tables: [
      {
        title: "What to do when results move",
        columns: ["Situation", "Action"],
        rows: [
          ["CPL passes the alert level", "Check tracking, then creative, audience and landing page before changing budget"],
          ["CPL passes the pause level with enough data", "Pause the ad group and move budget to stronger campaigns"],
          ["CPL beats the plan and holds steady", "Raise budget in steps of about 20%, then review after 2–3 days"],
          ["Retargeting frequency gets too high", "Refresh creative, widen the audience window"],
          ["CPL is low but few people come for a trial", "Add qualifying questions to the form, optimize for qualified leads"],
        ],
      },
      {
        title: "Tracking and reporting",
        columns: ["Item", "Details"],
        rows: [
          ["Events", "Pricing page view, form submission, booking, call, trial visit, signed contract"],
          ["Tools", "GA4, Google Tag Manager, Meta Pixel and CAPI, TikTok Pixel and Events API, CRM"],
          ["UTM naming", "channel_campaign_branch_creative, for example meta_leadform_govap_tour01"],
          ["Daily report", "Spend, leads, CPL, campaigns past their limit"],
          ["Weekly report", "Results against plan, strong and weak creative, budget moves to make"],
          ["Final report", "Qualified leads, trials, customers, ROAS, lessons for the next launch"],
        ],
      },
    ],
  },
];
