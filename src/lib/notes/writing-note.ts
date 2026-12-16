import type { NoteEntry } from "../../data/notes";

/** The parts of a Writing entry a note is made from (kept free of the content loader for tests). */
export interface WritingNoteSource {
  slug: string;
  body: string;
  data: {
    title: string;
    description: string;
    category: string;
    date: Date;
    updatedAt?: Date;
    tags?: string[];
    linkable?: boolean;
  };
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

/** Converts an article's Markdown to the Notes subset. Notes are text only: image galleries,
 * their captions and Markdown images are dropped. */
export function writingBodyToNoteBody(markdown: string): string {
  const withFigures = markdown
    .replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<figure\b[\s\S]*?<\/figure>/g, "\n")
    .replace(/^\s*!\[[^\]]*\]\([^)]*\)\s*$/gm, "");

  const lines = withFigures.split("\n").map((line) => {
    // Any other block of HTML keeps only its text.
    if (/^\s*</.test(line)) return stripTags(line);
    return line.replace(/<\/?(em|strong|b|i|span|br)\b[^>]*>/g, "");
  });

  // Collapse runs of blank lines left behind by removed markup.
  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function writingEntryToNote(entry: WritingNoteSource): NoteEntry {
  const { data } = entry;
  const parts = [`# ${data.title}`, data.description, "", writingBodyToNoteBody(entry.body)];
  if (data.linkable !== false) parts.push("", "---", `[Read “${data.title}” in Writing](/writing/${entry.slug})`);

  return {
    id: entry.slug,
    folder: data.category,
    createdAt: data.date.toISOString(),
    updatedAt: (data.updatedAt ?? data.date).toISOString(),
    dateOnly: true,
    tags: data.tags?.length ? data.tags : undefined,
    body: parts.join("\n"),
  };
}
