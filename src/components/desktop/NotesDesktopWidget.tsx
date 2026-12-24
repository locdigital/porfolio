import { useEffect, useState } from "react";
import { Pin } from "@/components/icons/f7";
import { getNotePreview, getNoteTitle, type NoteEntry } from "../../data/notes";
import { formatListDate } from "../apps/notes/note-dates";
import { getNotesUrl } from "../../lib/app-routes";

interface WidgetNote {
  id: string;
  title: string;
  preview: string;
  pinned: boolean;
  time: number;
  dateOnly: boolean;
}

let widgetNotesRequest: Promise<WidgetNote[]> | null = null;

/** Same endpoint as the Notes app; fetched once per page load. */
function loadWidgetNotes(): Promise<WidgetNote[]> {
  widgetNotesRequest ??= fetch("/api/notes.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Notes request failed: ${response.status}`);
      return response.json() as Promise<{ notes: NoteEntry[] }>;
    })
    .then(({ notes }) =>
      notes
        .map((note) => ({
          id: note.id,
          title: getNoteTitle(note),
          preview: getNotePreview(note),
          pinned: Boolean(note.pinned),
          time: Date.parse(note.updatedAt),
          dateOnly: Boolean(note.dateOnly),
        }))
        // Pinned first, then newest, like the app's list.
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.time - a.time),
    )
    .catch((error) => {
      widgetNotesRequest = null;
      throw error;
    });
  return widgetNotesRequest;
}

/**
 * Pinned Notes widget: the latest notes at a glance. Tapping a note opens the
 * Notes window on it; tapping the header opens the app as it was.
 */
export function NotesDesktopWidget({
  onOpen,
  onOpenUrl,
}: {
  onOpen: () => void;
  onOpenUrl?: (url: string) => void;
}) {
  const [notes, setNotes] = useState<WidgetNote[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    loadWidgetNotes().then(
      (items) => alive && setNotes(items),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, []);

  const now = Date.now();
  const openNote = (id: string) => (onOpenUrl ? onOpenUrl(getNotesUrl(id)) : onOpen());

  return (
    <div className="dw-notes">
      <button type="button" className="dw-notes-head" onClick={onOpen} aria-label="Open Notes">
        <span className="dw-notes-icon" aria-hidden="true" />
        <span className="dw-notes-name">Notes</span>
        {notes && <span className="dw-notes-count">{notes.length}</span>}
      </button>

      {notes && notes.length > 0 ? (
        <ul className="dw-notes-list">
          {notes.slice(0, 4).map((note) => (
            <li key={note.id}>
              <button type="button" className="dw-notes-item" onClick={() => openNote(note.id)}>
                <span className="dw-notes-title">
                  {note.pinned && <Pin size={11} strokeWidth={2.4} aria-label="Pinned" />}
                  {note.title}
                </span>
                <span className="dw-notes-meta">
                  <span className="dw-notes-date">{formatListDate(note.time, now, note.dateOnly)}</span>
                  {note.preview && <span className="dw-notes-preview">{note.preview}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="dw-notes-empty">{failed ? "Notes couldn't load." : notes ? "No notes yet." : ""}</div>
      )}
    </div>
  );
}
