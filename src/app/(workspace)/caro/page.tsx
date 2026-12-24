import WorkspacePage from "@/components/shell/WorkspacePage";
import CaroGame from "@/components/caro/CaroGame";

export default function Page() {
  return (
    <WorkspacePage
      currentPath="/caro"
      noindex
      title="Caro — Phuc Loc Nguyen"
      description="Play five in a row against the computer or a friend."
      breadcrumbs={[{ label: "Personal", href: "/" }, { label: "Caro" }]}
    >
      <CaroGame />
    </WorkspacePage>
  );
}
