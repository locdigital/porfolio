import { TOTAL_BUDGET_M, campaigns, scenarios, weeks } from "../../data/workflow-media-plan";
import "./MediaPlanSection.styles.css";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const totalLeads = campaigns.reduce((sum, c) => sum + (c.leads ?? 0), 0);
const totalShare = campaigns.reduce((sum, c) => sum + c.share, 0);
const base = scenarios[1];

const budgetOf = (share: number) => (TOTAL_BUDGET_M * share) / 100;
const cplOf = (budgetM: number, leads: number | null) =>
  leads ? `${number.format(Math.round((budgetM * 1000) / leads))}K` : "–";

const stats = [
  { label: "Budget, 30 days", value: `${TOTAL_BUDGET_M}M VND` },
  { label: "Forecast leads", value: number.format(totalLeads) },
  { label: "Blended CPL", value: `${cplOf(TOTAL_BUDGET_M, totalLeads)} VND` },
  { label: "3-month ROAS", value: `${base.roas}x` },
];

export default function MediaPlanSection() {
  return (
    <section className="page-section media-plan" aria-labelledby="heading-media-plan">
      <h2 id="heading-media-plan" className="section-title">Demo media plan: two branch openings</h2>
      <p className="media-plan-note">
        <strong>For demo purposes only.</strong> This shows how I would plan a 30-day launch for the Go Vap and
        District 8 branches. All figures are assumptions, not client data or campaign results.
      </p>

      <dl className="media-plan-stats">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <h3 id="media-plan-campaigns">Budget by campaign</h3>
      <div className="media-plan-scroll" role="region" aria-labelledby="media-plan-campaigns" tabIndex={0}>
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
                <td>{c.channel}</td>
                <th scope="row">{c.name}</th>
                <td>{c.goal}</td>
                <td className="is-number">{c.share}%</td>
                <td className="is-number">{number.format(budgetOf(c.share))}M</td>
                <td className="is-number">{c.leads === null ? "–" : number.format(c.leads)}</td>
                <td className="is-number">{cplOf(budgetOf(c.share), c.leads)}</td>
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

      <h3 id="media-plan-weeks">Weekly pacing</h3>
      <div className="media-plan-scroll" role="region" aria-labelledby="media-plan-weeks" tabIndex={0}>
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
                <td className="is-number">{number.format(w.budgetM)}M</td>
                <td className="is-number">{(w.budgetM / w.days).toFixed(1)}M</td>
                <td>{w.focus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 id="media-plan-scenarios">Scenarios</h3>
      <div className="media-plan-scroll" role="region" aria-labelledby="media-plan-scenarios" tabIndex={0}>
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
                <th scope="row">{s.label}</th>
                <td className="is-number">{number.format(s.leads)}</td>
                <td className="is-number">{cplOf(TOTAL_BUDGET_M, s.leads)}</td>
                <td className="is-number">{number.format(s.trials)}</td>
                <td className="is-number">{s.customers}</td>
                <td className="is-number">{s.roas}x</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
