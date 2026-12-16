import "./notes.css";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, Folder, LayoutGrid, List, PanelLeft, Search, Share, X } from "lucide-react";
import {
  NOTES_ACCOUNT,
  NOTE_FOLDERS,
  countNoteImages,
  getNotePreview,
  getNoteTitle,
  type NoteEntry,
} from "../../../data/notes";
import { getNotesUrl, NOTES_DEFAULT_TITLE, parseNotesUrl } from "../../../lib/app-routes";
import { NoteBody } from "./note-body";
import { formatFullDate, formatListDate, getDateGroup } from "./note-dates";

interface NotesAppProps {
  initialUrl?: string;
  onUrlChange?: (url: string, title?: string) => void;
}

type Scope = { kind: "all" } | { kind: "folder"; name: string } | { kind: "tag"; name: string };
type ViewMode = "list" | "gallery";

interface NoteItem {
  note: NoteEntry;
  title: string;
  preview: string;
  photos: number;
  time: number;
  search: string;
}

interface NoteGroup {
  label: string;
  items: NoteItem[];
}

const VIEW_KEY = "notes-view-mode-v1";
/** Below this app width the three panes collapse into one at a time. */
const NARROW_WIDTH = 720;
/** Below this width the folder sidebar starts hidden so the note keeps room to read. */
const COMPACT_WIDTH = 1000;

function normalize(value: string): string {
  return value
    .replace(/[đĐ]/g, "d")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

interface NotesData {
  items: NoteItem[];
  byId: Map<string, NoteItem>;
  folders: string[];
  tags: string[];
}

function buildNotesData(notes: NoteEntry[]): NotesData {
  const items = notes
    .map((note) => {
      const title = getNoteTitle(note);
      return {
        note,
        title,
        preview: getNotePreview(note),
        photos: countNoteImages(note),
        time: Date.parse(note.updatedAt),
        search: normalize(`${title}\n${note.body}\n${note.folder}\n${(note.tags ?? []).join(" ")}`),
      };
    })
    .sort((a, b) => b.time - a.time);
  const present = new Set(notes.map((note) => note.folder));
  const ordered = NOTE_FOLDERS.filter((name) => present.has(name));
  const rest = [...present].filter((name) => !ordered.includes(name)).sort();
  return {
    items,
    byId: new Map(items.map((item) => [item.note.id, item])),
    folders: [...ordered, ...rest],
    tags: [...new Set(notes.flatMap((note) => note.tags ?? []))].sort(),
  };
}

const NOTES_ENDPOINT = "/api/notes.json";
let notesRequest: Promise<NotesData> | null = null;

/** Fetches the notes once per page load; later windows reuse the same result. */
function loadNotes(): Promise<NotesData> {
  notesRequest ??= fetch(NOTES_ENDPOINT)
    .then((response) => {
      if (!response.ok) throw new Error(`Notes request failed: ${response.status}`);
      return response.json() as Promise<{ notes: NoteEntry[] }>;
    })
    .then((payload) => buildNotesData(payload.notes))
    .catch((error) => {
      notesRequest = null;
      throw error;
    });
  return notesRequest;
}

function scopeLabel(scope: Scope): string {
  if (scope.kind === "all") return `All ${NOTES_ACCOUNT}`;
  return scope.kind === "tag" ? `#${scope.name}` : scope.name;
}

function inScope(item: NoteItem, scope: Scope): boolean {
  if (scope.kind === "folder") return item.note.folder === scope.name;
  if (scope.kind === "tag") return item.note.tags?.includes(scope.name) ?? false;
  return true;
}

function groupItems(items: NoteItem[], now: number): NoteGroup[] {
  const groups: NoteGroup[] = [];
  const pinned = items.filter((item) => item.note.pinned);
  if (pinned.length) groups.push({ label: "Pinned", items: pinned });
  for (const item of items) {
    if (item.note.pinned) continue;
    const label = getDateGroup(item.time, now);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}

export function NotesApp({ initialUrl, onUrlChange }: NotesAppProps = {}) {
  const initialNoteId = useMemo(() => {
    const raw =
      initialUrl ??
      (typeof window !== "undefined" ? `${window.location.pathname}${window.location.hash}` : "");
    return parseNotesUrl(raw).noteId;
  }, [initialUrl]);

  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<NotesData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [scope, setScope] = useState<Scope>({ kind: "all" });
  const [view, setView] = useState<ViewMode>("list");
  const [selectedId, setSelectedId] = useState<string | null>(initialNoteId);
  // Gallery: whether the selected note is open full-width. Narrow list: whether the note pane is showing.
  const [noteOpen, setNoteOpen] = useState(initialNoteId !== null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [narrow, setNarrow] = useState(false);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadNotes().then(
      (loaded) => !cancelled && setData(loaded),
      () => !cancelled && setLoadError(true),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === "list" || saved === "gallery") setView(saved);
    } catch {}
    return () => window.clearInterval(timer);
  }, []);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let last: "narrow" | "compact" | "wide" | null = null;
    const sync = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      const mode = width < NARROW_WIDTH ? "narrow" : width < COMPACT_WIDTH ? "compact" : "wide";
      if (mode === last) return;
      last = mode;
      setNarrow(mode === "narrow");
      // Crossing a breakpoint resets the sidebar: docked when wide, hidden (toggle to show) when
      // compact so the list and note share the width, a drawer when narrow.
      setSidebarOpen(mode === "wide");
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The window's title bar floats over the sidebar header; leave it the empty
  // part of that header to drag by, but never the toolbar buttons.
  useLayoutEffect(() => {
    const win = rootRef.current?.closest<HTMLElement>(".desktop-app-window");
    if (!win) return;
    win.style.setProperty("--notes-drag-width", sidebarOpen && !narrow ? "172px" : "80px");
  }, [sidebarOpen, narrow]);

  const searchTerm = normalize(query.trim());
  const items = data?.items ?? [];
  const visible = useMemo(
    () =>
      (data?.items ?? []).filter((item) =>
        searchTerm ? searchTerm.split(/\s+/).every((word) => item.search.includes(word)) : inScope(item, scope),
      ),
    [data, scope, searchTerm],
  );
  const groups = useMemo(() => groupItems(visible, now ?? Date.now()), [visible, now]);
  const ordered = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  // Keep a visible note selected in the list, as Notes does when the folder changes.
  useEffect(() => {
    if (!data) return;
    if (selectedId && ordered.some((item) => item.note.id === selectedId)) return;
    setSelectedId(ordered[0]?.note.id ?? null);
    if (view === "gallery" || narrow) setNoteOpen(false);
  }, [data, ordered, selectedId, view, narrow]);

  const selected = selectedId ? data?.byId.get(selectedId) ?? null : null;
  const showsNote = selected !== null && ((view === "list" && !narrow) || noteOpen);

  const onUrlChangeRef = useRef(onUrlChange);
  onUrlChangeRef.current = onUrlChange;
  useEffect(() => {
    // Until the notes arrive, keep whatever URL the window opened with.
    if (!data) return;
    const openNote = showsNote ? selected?.note ?? null : null;
    onUrlChangeRef.current?.(
      getNotesUrl(openNote?.id),
      openNote ? `${getNoteTitle(openNote)} — Notes` : NOTES_DEFAULT_TITLE,
    );
  }, [data, showsNote, selected]);

  const setViewMode = (mode: ViewMode) => {
    setView(mode);
    setNoteOpen(false);
    try {
      localStorage.setItem(VIEW_KEY, mode);
    } catch {}
  };

  const chooseScope = (next: Scope) => {
    setScope(next);
    setQuery("");
    setNoteOpen(false);
    if (narrow) setSidebarOpen(false);
  };

  const openNote = (id: string) => {
    setSelectedId(id);
    setNoteOpen(true);
  };

  const handleShare = async () => {
    if (!selected) return;
    const url = new URL(getNotesUrl(selected.note.id), window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const moveSelection = useCallback(
    (step: number) => {
      if (ordered.length === 0) return;
      const index = ordered.findIndex((item) => item.note.id === selectedId);
      const next = ordered[Math.min(ordered.length - 1, Math.max(0, index + step))];
      setSelectedId(next.note.id);
      rootRef.current
        ?.querySelector<HTMLElement>(`[data-note-id="${CSS.escape(next.note.id)}"]`)
        ?.scrollIntoView({ block: "nearest" });
    },
    [ordered, selectedId],
  );

  const handleCollectionKey = (event: KeyboardEvent<HTMLElement>) => {
    const back = view === "gallery" ? ["ArrowLeft"] : [];
    const forward = view === "gallery" ? ["ArrowRight"] : [];
    if (event.key === "ArrowDown" || forward.includes(event.key)) {
      event.preventDefault();
      moveSelection(1);
    } else if (event.key === "ArrowUp" || back.includes(event.key)) {
      event.preventDefault();
      moveSelection(-1);
    } else if (event.key === "Enter" && selectedId) {
      event.preventDefault();
      openNote(selectedId);
    }
  };

  const handleRootKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
      event.preventDefault();
      searchRef.current?.focus();
    } else if (event.key === "Escape" && noteOpen && (view === "gallery" || narrow)) {
      setNoteOpen(false);
    }
  };

  const showFolder = scope.kind !== "folder" || searchTerm !== "";
  const emptyText = !data ? (loadError ? "Notes couldn't load" : "") : searchTerm ? "No Results" : "No Notes";
  const listDate = (item: NoteItem) => (now === null ? "" : formatListDate(item.time, now, item.note.dateOnly));
  const inNoteStage = noteOpen && (view === "gallery" || narrow);

  const renderNote = () =>
    selected ? (
      <article className="notes-detail" aria-label={selected.title} tabIndex={-1}>
        <p className="notes-detail__date">{formatFullDate(selected.time, selected.note.dateOnly)}</p>
        <NoteBody body={selected.note.body} />
      </article>
    ) : (
      <div className="notes-empty">{emptyText}</div>
    );

  const renderList = () => (
    <div className="notes-list" role="listbox" aria-label={scopeLabel(scope)} tabIndex={0} onKeyDown={handleCollectionKey}>
      {groups.length === 0 && <div className="notes-empty">{emptyText}</div>}
      {groups.map((group) => (
        <section key={group.label} className="notes-list__group" aria-label={group.label}>
          <h2 className="notes-list__heading">{group.label}</h2>
          {group.items.map((item) => {
            const isSelected = item.note.id === selectedId;
            return (
              <div
                key={item.note.id}
                role="option"
                aria-selected={isSelected}
                data-note-id={item.note.id}
                className={`notes-row${isSelected ? " is-selected" : ""}`}
                onClick={() => (narrow ? openNote(item.note.id) : setSelectedId(item.note.id))}
              >
                <div className="notes-row__text">
                  <div className="notes-row__title">{item.title}</div>
                  <div className="notes-row__meta">
                    <span className="notes-row__date">{listDate(item)}</span>
                    <span className="notes-row__preview">
                      {item.preview ||
                        (item.photos ? `${item.photos} photo${item.photos > 1 ? "s" : ""}` : "No additional text")}
                    </span>
                  </div>
                  {showFolder && (
                    <div className="notes-row__folder">
                      <Folder size={13} strokeWidth={1.6} aria-hidden="true" />
                      {item.note.folder}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );

  const renderGallery = () => (
    <div className="notes-gallery" role="listbox" aria-label={scopeLabel(scope)} tabIndex={0} onKeyDown={handleCollectionKey}>
      {groups.length === 0 && <div className="notes-empty">{emptyText}</div>}
      {groups.map((group) => (
        <section key={group.label} className="notes-gallery__group" aria-label={group.label}>
          <h2 className="notes-gallery__heading">{group.label}</h2>
          <div className="notes-gallery__grid">
            {group.items.map((item) => {
              const isSelected = item.note.id === selectedId;
              return (
                <div
                  key={item.note.id}
                  role="option"
                  aria-selected={isSelected}
                  data-note-id={item.note.id}
                  className={`notes-card${isSelected ? " is-selected" : ""}`}
                  onClick={(event) => {
                    // Mouse: click selects, double-click opens. Touch: a tap opens.
                    if (event.detail === 0 || matchMedia("(pointer: coarse)").matches) openNote(item.note.id);
                    else setSelectedId(item.note.id);
                  }}
                  onDoubleClick={() => openNote(item.note.id)}
                >
                  <div className="notes-card__thumb" aria-hidden="true">
                    <div className="notes-card__mini">
                      <NoteBody body={item.note.body} withImages={false} />
                    </div>
                  </div>
                  <div className="notes-card__title">{item.title}</div>
                  <div className="notes-card__date">{listDate(item)}</div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );

  const sidebarToggle = (
    <button
      type="button"
      className="notes-tool"
      onClick={() => setSidebarOpen((open) => !open)}
      aria-label={sidebarOpen ? "Hide folders" : "Show folders"}
      aria-expanded={sidebarOpen}
      title={sidebarOpen ? "Hide folders" : "Show folders"}
    >
      <PanelLeft size={19} strokeWidth={1.5} />
    </button>
  );

  const scopeButton = (next: Scope, label: string, count: number, key: string) => {
    const active = scope.kind === next.kind && (next.kind === "all" || (scope as { name?: string }).name === (next as { name: string }).name);
    return (
      <button
        key={key}
        type="button"
        className={`notes-folder${active && !searchTerm ? " is-active" : ""}`}
        onClick={() => chooseScope(next)}
        aria-current={active && !searchTerm ? "true" : undefined}
      >
        <Folder size={16} strokeWidth={1.6} className="notes-folder__icon" aria-hidden="true" />
        <span className="notes-folder__name">{label}</span>
        <span className="notes-folder__count">{count}</span>
      </button>
    );
  };

  return (
    <div
      ref={rootRef}
      className={`notes-app${view === "gallery" ? " is-gallery" : ""}${sidebarOpen ? "" : " is-sidebar-hidden"}${
        narrow ? " is-narrow" : ""
      }${inNoteStage ? " is-note-stage" : ""}`}
      onKeyDown={handleRootKey}
    >
      {narrow && sidebarOpen && (
        <button type="button" className="notes-scrim" aria-label="Hide folders" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className="notes-sidebar" aria-label="Folders" hidden={!sidebarOpen}>
        <div className="notes-sidebar__header">{sidebarToggle}</div>
        <nav className="notes-sidebar__nav">
          <div className="notes-sidebar__section">{NOTES_ACCOUNT}</div>
          {scopeButton({ kind: "all" }, `All ${NOTES_ACCOUNT}`, items.length, "all")}
          {(data?.folders ?? []).map((name) =>
            scopeButton(
              { kind: "folder", name },
              name,
              items.filter((item) => item.note.folder === name).length,
              `folder-${name}`,
            ),
          )}
          {(data?.tags.length ?? 0) > 0 && (
            <>
              <div className="notes-sidebar__section">Tags</div>
              <div className="notes-tags">
                {data?.tags.map((tag) => {
                  const active = scope.kind === "tag" && scope.name === tag && !searchTerm;
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`notes-tag${active ? " is-active" : ""}`}
                      onClick={() => chooseScope(active ? { kind: "all" } : { kind: "tag", name: tag })}
                      aria-pressed={active}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </nav>
      </aside>

      <section className="notes-main">
        <header className="notes-toolbar">
          <div className="notes-toolbar__lead">
            {(!sidebarOpen || narrow) && sidebarToggle}
            <div className="notes-segmented" role="group" aria-label="View">
              <button
                type="button"
                className={`notes-tool${view === "list" ? " is-on" : ""}`}
                onClick={() => setViewMode("list")}
                aria-pressed={view === "list"}
                aria-label="Show notes as list"
                title="List"
              >
                <List size={20} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className={`notes-tool${view === "gallery" ? " is-on" : ""}`}
                onClick={() => setViewMode("gallery")}
                aria-pressed={view === "gallery"}
                aria-label="Show notes as gallery"
                title="Gallery"
              >
                <LayoutGrid size={19} strokeWidth={1.5} />
              </button>
            </div>
            {inNoteStage && (
              <button
                type="button"
                className="notes-tool"
                onClick={() => setNoteOpen(false)}
                aria-label="Back to notes"
                title="Back"
              >
                <ChevronLeft size={22} strokeWidth={1.6} />
              </button>
            )}
          </div>
          <div className="notes-toolbar__trail">
            <button
              type="button"
              className="notes-tool"
              onClick={handleShare}
              disabled={!showsNote}
              aria-label="Copy link to this note"
              title={copied ? "Link copied" : "Copy link"}
            >
              <Share size={19} strokeWidth={1.5} />
            </button>
            <label className="notes-search">
              <Search size={15} strokeWidth={1.8} aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                placeholder="Search"
                aria-label="Search all notes"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setNoteOpen(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setQuery("");
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    rootRef.current?.querySelector<HTMLElement>(".notes-list, .notes-gallery")?.focus();
                  }
                }}
              />
              {query && (
                <button type="button" className="notes-search__clear" onClick={() => setQuery("")} aria-label="Clear search">
                  <X size={11} strokeWidth={2.4} />
                </button>
              )}
            </label>
          </div>
          {copied && (
            <div className="notes-toast" role="status">
              Link copied
            </div>
          )}
        </header>

        <div className="notes-content">
          {inNoteStage ? (
            <div className="notes-detail-pane">{renderNote()}</div>
          ) : view === "gallery" ? (
            renderGallery()
          ) : (
            <>
              <div className="notes-list-pane">{renderList()}</div>
              {!narrow && <div className="notes-detail-pane">{renderNote()}</div>}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default NotesApp;
