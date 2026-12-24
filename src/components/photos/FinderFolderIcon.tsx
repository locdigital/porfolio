interface Props {
  className?: string;
}
import { classList } from "@/lib/jsx-helpers";
import "./FinderFolderIcon.styles.css";

export default function FinderFolderIcon(props: Props & { children?: React.ReactNode }) {
/* Blue folder icon, same art as the case study folders: back with the tab and
   a sheet of paper, plus a front flap. Both layers are 600×484.
   Size it with `width` on the parent or the `class` prop. */
const { className } = props;

  return (
    <><span className={classList(["finder-folder", className])} aria-hidden="true" data-scope-lshefflf="">
  <span className="finder-folder-back" data-scope-lshefflf="" />
  <span className="finder-folder-flap" data-scope-lshefflf="" />
</span></>
  );
}
