export type PlanTone = "gray" | "dark" | "blue" | "green" | "yellow" | "orange" | "red" | "purple";

const tones: Record<string, PlanTone> = {
  // Channels
  TikTok: "dark",
  Meta: "blue",
  Google: "yellow",
  // Goals
  Awareness: "purple",
  Leads: "green",
  // Scenarios
  Conservative: "orange",
  Base: "blue",
  Strong: "green",
  // Keyword match types
  Exact: "green",
  Phrase: "blue",
  Negative: "red",
};

/** Small colored label, in the style of a Notion select property. */
export default function PlanTag({ label, tone }: { label: string; tone?: PlanTone }) {
  return (
    <span className="plan-tag" data-tone={tone ?? tones[label] ?? "gray"}>
      {label}
    </span>
  );
}
