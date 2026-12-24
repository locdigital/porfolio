import WorkspacePage from "@/components/shell/WorkspacePage";
import ChessGame from "@/components/chess/ChessGame";

export default function Page() {
  return (
    <WorkspacePage
      currentPath="/chess"
      noindex
      title="Chess — Phuc Loc Nguyen"
      description="Take a break and play a game of chess against Stockfish."
      breadcrumbs={[{ label: "Personal", href: "/" }, { label: "Chess" }]}
    >
      <ChessGame />
    </WorkspacePage>
  );
}
