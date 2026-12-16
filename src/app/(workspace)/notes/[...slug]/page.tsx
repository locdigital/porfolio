import { notFound } from "next/navigation";
import AppRoutePage from "@/components/shell/AppRoutePage";
import { NOTES_BASE_PATH } from "@/lib/app-routes";
import { getAllNotes } from "@/lib/notes/load-notes";
import { getNotePreview, getNoteTitle } from "@/data/notes";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getAllNotes()).map((note) => ({ slug: note.id.split("/") }));
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const slug = (await params).slug.join("/");
  const note = (await getAllNotes()).find((item) => item.id === slug);
  if (!note) notFound();
  return (
    <AppRoutePage
      currentPath={`${NOTES_BASE_PATH}/${slug}`}
      title={`${getNoteTitle(note)} — Notes`}
      description={getNotePreview(note) || "A note in Phuc Loc Nguyen's workspace."}
    />
  );
}
