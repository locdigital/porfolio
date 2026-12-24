import { gmvMaxPeriods, shopMetrics } from "../../data/playah-results";
import PlayahShots from "./PlayahShots";
import "./MediaPlanSection.styles.css";
import "./PlayahResults.styles.css";

const number = new Intl.NumberFormat("en-US");

export default function PlayahResults() {
  return (
    <section className="page-section media-plan" aria-labelledby="heading-playah-results">
      <h2 id="heading-playah-results" className="section-title">TikTok Shop results</h2>
      <h3>First 18 days of August 2025</h3>
      <p className="media-plan-note">
        August 1–18 compared with all of July (July 1–31), so the growth comes from 18 days against 31.
      </p>

      <dl className="media-plan-stats">
        {shopMetrics.map((metric) => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
            <dd className="playah-change">{metric.change}</dd>
          </div>
        ))}
      </dl>

      <h3 id="playah-gmv-max">GMV Max, selected periods</h3>
      <div className="media-plan-scroll" role="region" aria-labelledby="playah-gmv-max" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col" className="is-number">Ad cost (VND)</th>
              <th scope="col" className="is-number">Orders</th>
              <th scope="col" className="is-number">Revenue (VND)</th>
              <th scope="col" className="is-number">ROI</th>
            </tr>
          </thead>
          <tbody>
            {gmvMaxPeriods.map((day) => (
              <tr key={day.date}>
                <th scope="row">{day.date}</th>
                <td className="is-number">{number.format(day.cost)}</td>
                <td className="is-number">{day.orders}</td>
                <td className="is-number">{number.format(day.revenue)}</td>
                <td className="is-number">{day.roi.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="media-plan-note playah-footnote">
        ROI is as reported by GMV Max, which can also credit organic shop orders. Very low spend
        pushes it up, so it is not a typical ad return. In February 2026, ads spent only on the 16th while orders
        continued through the 19th.
      </p>

      <PlayahShots />
    </section>
  );
}
