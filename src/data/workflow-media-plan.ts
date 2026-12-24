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

export const scenarios = [
  { label: "Conservative", leads: 2011, trials: 604, customers: 121, roas: 1.5 },
  { label: "Base", leads: 3017, trials: 905, customers: 181, roas: 2.2 },
  { label: "Strong", leads: 3855, trials: 1157, customers: 231, roas: 2.8 },
];
