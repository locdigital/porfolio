// Client behaviour for FormulaCalculator; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";

  const calculatorDefinitions = {
    roas: {
      label: "Return on ad spend",
      hint: "Revenue generated for every 1 unit of ad spend.",
      calculate: ({ revenue, spend }: Record<string, number>) => revenue / spend,
      format: "ratio",
      denominator: "spend",
    },
    mer: {
      label: "Marketing efficiency ratio",
      hint: "Total revenue generated for every 1 unit of marketing spend.",
      calculate: ({ revenue, spend }: Record<string, number>) => revenue / spend,
      format: "ratio",
      denominator: "spend",
    },
    cac: {
      label: "Customer acquisition cost",
      hint: "Cost to acquire one new customer, in the currency used above.",
      calculate: ({ cost, customers }: Record<string, number>) => cost / customers,
      format: "number",
      denominator: "customers",
    },
    cvr: {
      label: "Conversion rate",
      hint: "Percentage of sessions that resulted in an order.",
      calculate: ({ orders, sessions }: Record<string, number>) => (orders / sessions) * 100,
      format: "percent",
      denominator: "sessions",
    },
    aov: {
      label: "Average order value",
      hint: "Average revenue per order, in the currency used above.",
      calculate: ({ revenue, orders }: Record<string, number>) => revenue / orders,
      format: "number",
      denominator: "orders",
    },
    revenue: {
      label: "Estimated revenue",
      hint: "Estimated revenue in the same currency used for AOV.",
      calculate: ({ sessions, cvr, aov }: Record<string, number>) => sessions * (cvr / 100) * aov,
      format: "number",
    },
    "break-even-roas": {
      label: "Break-even ROAS",
      hint: "Minimum ROAS required to cover ad spend before fixed costs.",
      calculate: ({ margin }: Record<string, number>) => 1 / (margin / 100),
      format: "ratio",
      denominator: "margin",
    },
    "contribution-profit": {
      label: "Post-ad contribution profit",
      hint: "Amount left after non-ad variable costs and advertising spend.",
      calculate: ({ revenue, margin, spend }: Record<string, number>) => revenue * (margin / 100) - spend,
      format: "number",
    },
  } as const;

  interface CalculatorClientConfig {
    numberLocale?: string;
    invalidInputError?: string;
    zeroDivisorError?: string;
    labels?: Record<string, { label: string; hint: string }>;
  }

  onPageLoad((signal) => {
    document.querySelectorAll<HTMLElement>("[data-metric-calculator]").forEach((calculator) => {
      const form = calculator.querySelector<HTMLFormElement>("[data-calculator-form]");
      const resultLabel = calculator.querySelector<HTMLElement>("[data-result-label]");
      const resultValue = calculator.querySelector<HTMLElement>("[data-result-value]");
      const resultHint = calculator.querySelector<HTMLElement>("[data-result-hint]");
      const resultError = calculator.querySelector<HTMLElement>("[data-result-error]");
      if (!form || !resultLabel || !resultValue || !resultHint || !resultError) return;

      let config: CalculatorClientConfig = {};
      try {
        config = JSON.parse(calculator.dataset.calculatorConfig || "{}") as CalculatorClientConfig;
      } catch {
        config = {};
      }

      const numLocale = config.numberLocale || "en-US";
      const invalidInputError = config.invalidInputError || "Enter a valid number within the allowed range.";
      const zeroDivisorError = config.zeroDivisorError || "The divisor must be greater than zero.";

      const getSelect = () => calculator.querySelector<HTMLSelectElement>("[data-metric-select]");
      const numberFormatter = new Intl.NumberFormat(numLocale, { maximumFractionDigits: 2 });
      const preciseFormatter = new Intl.NumberFormat(numLocale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      const updateResult = () => {
        const select = getSelect();
        if (!select) return;
        const metricId = select.value as keyof typeof calculatorDefinitions;
        const definition = calculatorDefinitions[metricId];
        const activePanel = calculator.querySelector<HTMLElement>(`[data-metric-panel="${metricId}"]`);
        if (!definition || !activePanel) return;

        const localized = config.labels?.[metricId];
        resultLabel.textContent = localized?.label || definition.label;
        resultHint.textContent = localized?.hint || definition.hint;
        resultError.hidden = true;

        const inputs = Array.from(activePanel.querySelectorAll<HTMLInputElement>("[data-value]"));
        const hasEmptyInput = inputs.some((input) => input.value.trim() === "");
        if (hasEmptyInput) {
          resultValue.textContent = "—";
          return;
        }

        const values = Object.fromEntries(inputs.map((input) => [input.dataset.value, input.valueAsNumber]));
        const hasInvalidInput = inputs.some((input) => !Number.isFinite(input.valueAsNumber) || !input.checkValidity());
        if (hasInvalidInput) {
          resultValue.textContent = "—";
          resultError.textContent = invalidInputError;
          resultError.hidden = false;
          return;
        }

        if ("denominator" in definition && values[definition.denominator] === 0) {
          resultValue.textContent = "—";
          resultError.textContent = zeroDivisorError;
          resultError.hidden = false;
          return;
        }

        const result = definition.calculate(values);
        if (!Number.isFinite(result)) {
          resultValue.textContent = "—";
          return;
        }

        if (definition.format === "ratio") resultValue.textContent = `${preciseFormatter.format(result)}x`;
        else if (definition.format === "percent") resultValue.textContent = `${preciseFormatter.format(result)}%`;
        else resultValue.textContent = numberFormatter.format(result);

        resultValue.classList.toggle("is-negative", result < 0);
      };

      const showMetric = () => {
        const select = getSelect();
        if (!select) return;
        calculator.querySelectorAll<HTMLElement>("[data-metric-panel]").forEach((panel) => {
          panel.hidden = panel.dataset.metricPanel !== select.value;
        });
        resultValue.classList.remove("is-negative");
        updateResult();
      };

      calculator.addEventListener(
        "change",
        (event) => {
          if (event.target instanceof Element && event.target.matches("[data-metric-select]")) {
            showMetric();
          }
        },
        { signal },
      );
      calculator.addEventListener("dropdown:change", showMetric, { signal });
      form.addEventListener("input", updateResult, { signal });
      showMetric();
    });
  });

