import { Fragment, type ReactNode } from "react";

/**
 * Renders the Markdown subset documented in src/data/notes.ts as read-only
 * Apple Notes-style blocks. No HTML from the note is ever injected.
 */

type Block =
  | { kind: "title" | "heading" | "subheading" | "paragraph" | "quote"; text: string }
  | { kind: "blank" | "divider" }
  | { kind: "bullet" | "number"; text: string; depth: number; index: number }
  | { kind: "check"; text: string; depth: number; done: boolean }
  | { kind: "code"; lines: string[] }
  | { kind: "image"; alt: string; src: string };

function parseBlocks(body: string): Block[] {
  const blocks: Block[] = [];
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  // Running counters for numbered lists, one per indent depth.
  let numbering: number[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const depth = Math.floor((raw.match(/^ */)?.[0].length ?? 0) / 2);
    const line = raw.trim();

    if (line.startsWith("```")) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      blocks.push({ kind: "code", lines: code });
      numbering = [];
      continue;
    }

    let match: RegExpMatchArray | null;
    if ((match = line.match(/^\d+[.)]\s+(.*)$/))) {
      numbering = numbering.slice(0, depth + 1);
      numbering[depth] = (numbering[depth] ?? 0) + 1;
      blocks.push({ kind: "number", text: match[1], depth, index: numbering[depth] });
      continue;
    }
    if (!/^\s*$/.test(raw) && depth === 0) numbering = [];

    if (!line) blocks.push({ kind: "blank" });
    else if (blocks.length === 0 && line.startsWith("# ")) blocks.push({ kind: "title", text: line.slice(2) });
    else if (line.startsWith("# ")) blocks.push({ kind: "heading", text: line.slice(2) });
    else if (line.startsWith("## ")) blocks.push({ kind: "heading", text: line.slice(3) });
    else if (line.startsWith("### ")) blocks.push({ kind: "subheading", text: line.slice(4) });
    else if (/^-{3,}$/.test(line)) blocks.push({ kind: "divider" });
    else if ((match = line.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/)))
      blocks.push({ kind: "check", text: match[2], depth, done: match[1] !== " " });
    else if ((match = line.match(/^[-*]\s+(.*)$/))) blocks.push({ kind: "bullet", text: match[1], depth, index: 0 });
    else if (line.startsWith(">")) blocks.push({ kind: "quote", text: line.replace(/^>\s?/, "") });
    else if ((match = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)))
      blocks.push({ kind: "image", alt: match[1], src: match[2] });
    else blocks.push({ kind: "paragraph", text: line });
  }
  return blocks;
}

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function isSafeHref(href: string): boolean {
  return /^(https?:|mailto:|\/)/i.test(href);
}

function renderInline(text: string): ReactNode {
  const parts = text.split(INLINE).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      return isSafeHref(link[2]) ? (
        <a key={i} href={link[2]} target={link[2].startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer">
          {link[1]}
        </a>
      ) : (
        <Fragment key={i}>{link[1]}</Fragment>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** `withImages={false}` leaves pictures out, e.g. in gallery thumbnails. */
export function NoteBody({ body, withImages = true }: { body: string; withImages?: boolean }) {
  const blocks = parseBlocks(body).filter((block) => withImages || block.kind !== "image");
  return (
    <div className="notes-body">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "title":
            return <h1 key={i} className="notes-body__title">{renderInline(block.text)}</h1>;
          case "heading":
            return <h2 key={i} className="notes-body__heading">{renderInline(block.text)}</h2>;
          case "subheading":
            return <h3 key={i} className="notes-body__subheading">{renderInline(block.text)}</h3>;
          case "paragraph":
            return <p key={i}>{renderInline(block.text)}</p>;
          case "quote":
            return <blockquote key={i}>{renderInline(block.text)}</blockquote>;
          case "blank":
            return <div key={i} className="notes-body__blank" aria-hidden="true" />;
          case "divider":
            return <hr key={i} />;
          case "code":
            return <pre key={i}><code>{block.lines.join("\n")}</code></pre>;
          case "image":
            return <img key={i} src={block.src} alt={block.alt} loading="lazy" decoding="async" />;
          case "bullet":
          case "number":
            return (
              <div
                key={i}
                className={`notes-body__item notes-body__item--${block.kind}`}
                style={{ paddingInlineStart: `${1.6 + block.depth * 1.5}em` }}
              >
                <span className="notes-body__marker" aria-hidden="true">
                  {block.kind === "number" ? `${block.index}.` : block.depth % 2 ? "◦" : "•"}
                </span>
                {renderInline(block.text)}
              </div>
            );
          case "check":
            return (
              <div
                key={i}
                className={`notes-body__item notes-body__item--check${block.done ? " is-done" : ""}`}
                style={{ paddingInlineStart: `${1.75 + block.depth * 1.5}em` }}
              >
                <span
                  className="notes-body__checkbox"
                  role="img"
                  aria-label={block.done ? "Done" : "Not done"}
                >
                  {block.done && (
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4 8.4 6.8 11 12 5.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className="notes-body__check-text">{renderInline(block.text)}</span>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
