interface Props {
  className?: string;
}
import { classList } from "@/lib/jsx-helpers";
import "./FinderFolderIcon.styles.css";

export default function FinderFolderIcon(props: Props & { children?: React.ReactNode }) {
/* Finder-style blue folder icon: darker back with the tab, lighter front
   from y=16.5 of a 120×101 box, two faint grooves near the bottom.
   Size it with `width` on the parent or the `class` prop. */
const { className } = props;

  return (
    <><span className={classList(["finder-folder", className])} aria-hidden="true" data-scope-lshefflf="">
  <svg className="finder-folder-back" viewBox="0 0 120 101" preserveAspectRatio="none" data-scope-lshefflf="">
    <path d="M0 8Q0 0 8 0H36C41 0 43.5 1.6 47 4.6C50 7.2 52.5 9.3 57 9.3H112Q120 9.3 120 17.3V93Q120 101 112 101H8Q0 101 0 93Z" data-scope-lshefflf="" />
  </svg>
  <span className="finder-folder-flap" data-scope-lshefflf="" />
</span></>
  );
}
