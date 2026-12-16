// Client behaviour for WritingDetailPage; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";
  import { initTocSpy } from "../../scripts/toc-spy";

  onPageLoad((signal) => {
    initTocSpy({ tocSelector: "[data-writing-toc]", signal });
  });

