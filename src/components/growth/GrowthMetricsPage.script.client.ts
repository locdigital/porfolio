// Client behaviour for GrowthMetricsPage; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";
  import { initTocSpy } from "../../scripts/toc-spy";

  onPageLoad((signal) => {
    initTocSpy({ tocSelector: "[data-formula-toc]", signal });
  });

