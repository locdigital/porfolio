import { NOTES, type NoteEntry } from "../../data/notes";

/** Every note the Notes app shows: the hand-written notes in src/data/notes.ts. */
export async function getAllNotes(): Promise<NoteEntry[]> {
  return NOTES;
}
