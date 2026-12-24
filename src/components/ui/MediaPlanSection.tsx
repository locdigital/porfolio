import {
  CPL_ALERT,
  CPL_PAUSE,
  TOTAL_BUDGET_M,
  campaigns,
  planDetails,
  scenarios,
  weeks,
  type PlanTable,
} from "../../data/workflow-media-plan";
import MediaPlanTableFrame from "./MediaPlanTableFrame";
import MediaPlanTabs from "./MediaPlanTabs";
import PlanTag from "./PlanTag";
import "./MediaPlanSection.styles.css";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const totalLeads = campaigns.reduce((sum, c) => sum + (c.leads ?? 0), 0);
const totalShare = campaigns.reduce((sum, c) => sum + c.share, 0);
const base = scenarios[1];

const budgetOf = (share: number) => (TOTAL_BUDGET_M * share) / 100;
const cplOf = (budgetM: number, leads: number | null) =>
  leads ? `${number.format(Math.round((budgetM * 1000) / leads))}K` : "–";

// Built from the campaign list so the limits always follow the planned CPL.
const cplLimits: PlanTable = {
  title: "CPL limits (VND)",
  columns: ["Campaign", "Planned", `Alert at ${Math.round(CPL_ALERT * 100)}%`, `Pause at ${Math.round(CPL_PAUSE * 100)}%`],
  rows: campaigns
    .filter((c) => c.leads)
    .map((c) => [
      c.channel === "Google" ? c.name : `${c.channel} ${c.name.toLowerCase()}`,
      ...[1, CPL_ALERT, CPL_PAUSE].map((limit) => cplOf(budgetOf(c.share) * limit, c.leads)),
    ]),
};

const details = planDetails.map((detail) =>
  detail.title === "Measurement" ? { ...detail, tables: [cplLimits, ...detail.tables] } : detail,
);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Meta lead form" becomes a Meta tag plus "Lead form"; campaigns without a prefix run on Google. */
function CampaignCell({ name }: { name: string }) {
  const prefix = ["TikTok", "Meta", "Google"].find((channel) => name.startsWith(`${channel} `));
  return (
    <span className="plan-campaign">
      <PlanTag label={prefix ?? "Google"} />
      {prefix ? capitalize(name.slice(prefix.length + 1)) : name}
    </span>
  );
}

function DetailCell({ column, value }: { column: string; value: string }) {
  if (column === "Campaign") return <CampaignCell name={value} />;
  if (column === "Placement" || column === "Match type") {
    return (
      <span className="plan-tags">
        {value.split(", ").map((label) => (
          <PlanTag key={label} label={capitalize(label)} />
        ))}
      </span>
    );
  }
  if (column === "Call to action") return <PlanTag label={value} tone="blue" />;
  if (column.startsWith("Alert at")) return <PlanTag label={value} tone="orange" />;
  if (column.startsWith("Pause at")) return <PlanTag label={value} tone="red" />;
  if (column === "Variations" || column === "Planned") return <strong>{value}</strong>;
  return value;
}

function DetailTable({ table }: { table: PlanTable }) {
  return (
    <MediaPlanTableFrame title={table.title}>
      <table>
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.slice(0, 2).join("|")}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row"><DetailCell column={table.columns[index]} value={cell} /></th>
                ) : (
                  <td key={index}><DetailCell column={table.columns[index]} value={cell} /></td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </MediaPlanTableFrame>
  );
}

const stats = [
  { label: "Budget, 30 days", tone: "blue", value: `${TOTAL_BUDGET_M}M VND` },
  { label: "Forecast leads", tone: "green", value: number.format(totalLeads) },
  { label: "Blended CPL", tone: "yellow", value: `${cplOf(TOTAL_BUDGET_M, totalLeads)} VND` },
  { label: "Forecast trials", tone: "purple", value: number.format(base.trials) },
];

const planTabs = [
  {
    id: "campaigns",
    label: "Campaigns",
    content: (
      <div className="media-plan-scroll" role="region" aria-label="Budget by campaign" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Channel</th>
              <th scope="col">Campaign</th>
              <th scope="col">Goal</th>
              <th scope="col" className="is-number">Share</th>
              <th scope="col" className="is-number">Budget (VND)</th>
              <th scope="col" className="is-number">Leads</th>
              <th scope="col" className="is-number">CPL (VND)</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr key={`${c.channel}-${c.name}`}>
                <td><PlanTag label={c.channel} /></td>
                <th scope="row">{c.name}</th>
                <td><PlanTag label={c.goal} /></td>
                <td className="is-number">{c.share}%</td>
                <td className="is-number"><strong>{number.format(budgetOf(c.share))}M</strong></td>
                <td className="is-number">{c.leads === null ? "–" : number.format(c.leads)}</td>
                <td className="is-number"><strong>{cplOf(budgetOf(c.share), c.leads)}</strong></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={3}>Total</th>
              <td className="is-number">{totalShare}%</td>
              <td className="is-number">{TOTAL_BUDGET_M}M</td>
              <td className="is-number">{number.format(totalLeads)}</td>
              <td className="is-number">{cplOf(TOTAL_BUDGET_M, totalLeads)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    ),
  },
  {
    id: "weeks",
    label: "Weekly pacing",
    content: (
      <div className="media-plan-scroll" role="region" aria-label="Weekly pacing" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Week</th>
              <th scope="col" className="is-number">Days</th>
              <th scope="col" className="is-number">Budget (VND)</th>
              <th scope="col" className="is-number">Per day (VND)</th>
              <th scope="col">Focus</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr key={w.label}>
                <th scope="row">{w.label}</th>
                <td className="is-number">{w.days}</td>
                <td className="is-number"><strong>{number.format(w.budgetM)}M</strong></td>
                <td className="is-number">{(w.budgetM / w.days).toFixed(1)}M</td>
                <td>{w.focus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: "scenarios",
    label: "Scenarios",
    content: (
      <div className="media-plan-scroll" role="region" aria-label="Scenarios" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Scenario</th>
              <th scope="col" className="is-number">Leads</th>
              <th scope="col" className="is-number">CPL (VND)</th>
              <th scope="col" className="is-number">Trials</th>
              <th scope="col" className="is-number">New customers</th>
              <th scope="col" className="is-number">3-month ROAS</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s) => (
              <tr key={s.label}>
                <th scope="row"><PlanTag label={s.label} /></th>
                <td className="is-number"><strong>{number.format(s.leads)}</strong></td>
                <td className="is-number">{cplOf(TOTAL_BUDGET_M, s.leads)}</td>
                <td className="is-number">{number.format(s.trials)}</td>
                <td className="is-number">{s.customers}</td>
                <td className="is-number"><strong>{s.roas}x</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  ...details.map((detail) => ({
    id: detail.title.toLowerCase(),
    label: detail.title,
    content: detail.tables.map((table) => <DetailTable key={table.title} table={table} />),
  })),
];

export default function MediaPlanSection() {
  return (
    <section className="page-section media-plan plan-notion" aria-labelledby="heading-media-plan">
      <h2 id="heading-media-plan" className="section-title">Demo media plan: two branch openings</h2>
      <p className="media-plan-note">
        <strong>For demo purposes only.</strong> This shows how I would plan a 30-day launch for the Go Vap and
        District 8 branches. All figures are assumptions, not client data or campaign results.
      </p>

      <dl className="media-plan-stats">
        {stats.map((stat) => (
          <div key={stat.label} data-tone={stat.tone}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <MediaPlanTabs label="Media plan sections" tabs={planTabs} />
    </section>
  );
}
