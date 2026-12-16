import Dropdown, { type DropdownOption } from "../ui/Dropdown";
import "./FormulaCalculator.styles.css";
import FormulaCalculatorScript from "./FormulaCalculator.script";

interface CalculatorField {
  id: string;
  label: string;
  placeholder: string;
  suffix?: string;
  min?: string;
  max?: string;
}

interface CalculatorMetric {
  id: string;
  label: string;
  formula: string;
  resultLabel: string;
  resultHint: string;
  fields: CalculatorField[];
}

export default function FormulaCalculator(props: Record<string, any> & { children?: React.ReactNode }) {


const enMetrics: CalculatorMetric[] = [
  {
    id: "roas",
    label: "ROAS",
    formula: "Attributed Revenue / Advertising Spend",
    resultLabel: "Return on ad spend",
    resultHint: "Revenue generated for every 1 unit of ad spend.",
    fields: [
      { id: "revenue", label: "Attributed revenue", placeholder: "400000000", suffix: "currency", min: "0" },
      { id: "spend", label: "Advertising spend", placeholder: "100000000", suffix: "currency", min: "0" },
    ],
  },
  {
    id: "mer",
    label: "MER",
    formula: "Total Revenue / Total Marketing Spend",
    resultLabel: "Marketing efficiency ratio",
    resultHint: "Total revenue generated for every 1 unit of marketing spend.",
    fields: [
      { id: "revenue", label: "Total revenue", placeholder: "1200000000", suffix: "currency", min: "0" },
      { id: "spend", label: "Total marketing spend", placeholder: "240000000", suffix: "currency", min: "0" },
    ],
  },
  {
    id: "cac",
    label: "CAC",
    formula: "Acquisition Cost / New Customers Acquired",
    resultLabel: "Customer acquisition cost",
    resultHint: "Cost to acquire one new customer, in the currency used above.",
    fields: [
      { id: "cost", label: "Acquisition cost", placeholder: "150000000", suffix: "currency", min: "0" },
      { id: "customers", label: "New customers acquired", placeholder: "600", suffix: "customers", min: "0" },
    ],
  },
  {
    id: "cvr",
    label: "CVR",
    formula: "Orders / Sessions × 100",
    resultLabel: "Conversion rate",
    resultHint: "Percentage of sessions that resulted in an order.",
    fields: [
      { id: "orders", label: "Orders", placeholder: "640", suffix: "orders", min: "0" },
      { id: "sessions", label: "Sessions", placeholder: "20000", suffix: "sessions", min: "0" },
    ],
  },
  {
    id: "aov",
    label: "AOV",
    formula: "Revenue / Number of Orders",
    resultLabel: "Average order value",
    resultHint: "Average revenue per order, in the currency used above.",
    fields: [
      { id: "revenue", label: "Revenue", placeholder: "450000000", suffix: "currency", min: "0" },
      { id: "orders", label: "Number of orders", placeholder: "1000", suffix: "orders", min: "0" },
    ],
  },
  {
    id: "revenue",
    label: "Revenue Decomposition",
    formula: "Sessions × Conversion Rate × Average Order Value",
    resultLabel: "Estimated revenue",
    resultHint: "Estimated revenue in the same currency used for AOV.",
    fields: [
      { id: "sessions", label: "Sessions", placeholder: "25000", suffix: "sessions", min: "0" },
      { id: "cvr", label: "Conversion rate", placeholder: "3", suffix: "%", min: "0", max: "100" },
      { id: "aov", label: "Average order value", placeholder: "400000", suffix: "currency", min: "0" },
    ],
  },
  {
    id: "break-even-roas",
    label: "Break-Even ROAS",
    formula: "1 / Pre-ad Contribution Margin Rate",
    resultLabel: "Break-even ROAS",
    resultHint: "Minimum ROAS required to cover ad spend before fixed costs.",
    fields: [
      { id: "margin", label: "Pre-ad contribution margin rate", placeholder: "40", suffix: "%", min: "0", max: "100" },
    ],
  },
  {
    id: "contribution-profit",
    label: "Contribution Profit",
    formula: "(Revenue × Pre-ad Contribution Margin Rate) − Advertising Spend",
    resultLabel: "Post-ad contribution profit",
    resultHint: "Amount left after non-ad variable costs and advertising spend.",
    fields: [
      { id: "revenue", label: "Revenue", placeholder: "1000000000", suffix: "currency", min: "0" },
      { id: "margin", label: "Pre-ad contribution margin rate", placeholder: "40", suffix: "%", min: "0", max: "100" },
      { id: "spend", label: "Advertising spend", placeholder: "220000000", suffix: "currency", min: "0" },
    ],
  },
];

const metrics: CalculatorMetric[] = enMetrics;

const metricOptions: DropdownOption[] = metrics.map((metric, index) => ({
  value: metric.id,
  label: metric.label,
  description: metric.resultLabel,
  keywords: `${metric.id} ${metric.resultLabel} ${metric.formula}`,
  selected: index === 0,
}));

const clientConfig = {
  numberLocale: "en-US",
  invalidInputError: "Enter a valid number within the allowed range.",
  zeroDivisorError: "The divisor must be greater than zero.",
  labels: Object.fromEntries(
    metrics.map((m) => [m.id, { label: m.resultLabel, hint: m.resultHint }]),
  ),
};

  return (
    <><div className="metric-calculator dash-card" data-metric-calculator="" data-calculator-config={JSON.stringify(clientConfig)} data-scope-7lcuxzg4="">
  <div className="calculator-heading" data-scope-7lcuxzg4="">
    <div data-scope-7lcuxzg4="">
      <span className="calculator-kicker" data-scope-7lcuxzg4="">Interactive tool</span>
      <h3 className="calculator-title" data-scope-7lcuxzg4="">Metric calculator</h3>
      <p className="calculator-intro" data-scope-7lcuxzg4="">
        Choose a metric and enter your own numbers. Results update as you type.
      </p>
    </div>

    <div className="metric-select-field" data-scope-7lcuxzg4="">
      <Dropdown id="calculator-metric" name="metric" dataKey="calculator-metric" selectDataAttr="data-metric-select" label="Metric" defaultLabel="Select metric" searchPlaceholder="Search metric..." emptyText="No metric found." allowDeselect={false} options={metricOptions} triggerClassName="h-[46px] rounded-[10px]" />
    </div>
  </div>

  <form className="calculator-form" data-calculator-form="" noValidate data-scope-7lcuxzg4="">
    <div className="calculator-input-area" data-scope-7lcuxzg4="">
      {metrics.map((metric, metricIndex) => (
        <fieldset key={metricIndex} className="calculator-fields" data-metric-panel={metric.id} hidden={metricIndex !== 0} data-scope-7lcuxzg4="">
          <legend className="sr-only" data-scope-7lcuxzg4="">
            {`${metric.label} inputs`}
          </legend>
          <div className="calculator-field-grid" data-scope-7lcuxzg4="">
            {metric.fields.map((field, __key: number) => (
              <label key={__key} className="calculator-field" data-scope-7lcuxzg4="">
                <span className="calculator-field-label" data-scope-7lcuxzg4="">{field.label}</span>
                <span className="calculator-input-wrap" data-scope-7lcuxzg4="">
                  <input className="calculator-input" type="number" inputMode="decimal" name={`${metric.id}-${field.id}`} data-value={field.id} min={field.min} max={field.max} step="any" placeholder={field.placeholder} autoComplete="off" data-scope-7lcuxzg4="" />
                  {field.suffix && <span className="calculator-suffix" data-scope-7lcuxzg4="">{field.suffix}</span>}
                </span>
              </label>
            ))}
          </div>
          <p className="calculator-formula" data-scope-7lcuxzg4="">
            <span data-scope-7lcuxzg4="">Formula</span>
            <code data-scope-7lcuxzg4="">{metric.formula}</code>
          </p>
        </fieldset>
      ))}
    </div>

    <output className="calculator-result" data-calculator-result="" aria-live="polite" data-scope-7lcuxzg4="">
      <span className="calculator-result-label" data-result-label="" data-scope-7lcuxzg4="">{metrics[0].resultLabel}</span>
      <strong className="calculator-result-value" data-result-value="" data-scope-7lcuxzg4="">—</strong>
      <span className="calculator-result-hint" data-result-hint="" data-scope-7lcuxzg4="">{metrics[0].resultHint}</span>
      <span className="calculator-result-error" data-result-error="" hidden data-scope-7lcuxzg4="" />
    </output>
  </form>
</div><FormulaCalculatorScript /></>
  );
}
