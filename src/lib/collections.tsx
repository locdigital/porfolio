// Local content collections (src/content/<name>/), validated with the zod schemas in
// src/content/config.ts. Keeps the small API the pages already use:
// getCollection(name, filter), CollectionEntry<name> and entry.render().
import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cache, type ReactElement } from "react";
import matter from "gray-matter";
import type { z } from "zod";
import { collections } from "@/content/config";
import { renderMarkdown, type MarkdownHeading } from "./markdown";

type Collections = typeof collections;
export type CollectionName = keyof Collections;
type DataOf<C extends CollectionName> = z.output<Collections[C]["schema"]>;

export type RenderResult = {
  Content: () => ReactElement;
  headings: MarkdownHeading[];
  html: string;
};

export type CollectionEntry<C extends CollectionName> = {
  /** File name relative to the collection folder (with extension for Markdown entries). */
  id: string;
  /** File name without extension. */
  slug: string;
  collection: C;
  data: DataOf<C>;
  /** Raw Markdown body (empty for JSON entries). */
  body: string;
  render: () => Promise<RenderResult>;
};

const CONTENT_DIR = path.join(process.cwd(), "src/content");

function readEntries<C extends CollectionName>(name: C): CollectionEntry<C>[] {
  const def = collections[name];
  const dir = path.join(CONTENT_DIR, name);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir);
  } catch {
    return [];
  }
  const entries: CollectionEntry<C>[] = [];
  for (const file of files.sort()) {
    if (file.startsWith("_") || file.startsWith(".")) continue;
    const full = path.join(dir, file);
    const ext = path.extname(file);
    const slug = file.slice(0, -ext.length);
    let raw: unknown;
    let body = "";
    if (def.type === "data") {
      if (ext !== ".json") continue;
      raw = JSON.parse(fs.readFileSync(full, "utf8"));
    } else {
      if (ext !== ".md") continue;
      const parsed = matter(fs.readFileSync(full, "utf8"));
      raw = parsed.data;
      body = parsed.content;
    }
    const result = def.schema.safeParse(raw);
    if (!result.success) {
      throw new Error(`Invalid ${name} entry ${file}: ${result.error.message}`);
    }
    let rendered: Promise<RenderResult> | undefined;
    entries.push({
      id: def.type === "data" ? slug : file,
      slug,
      collection: name,
      data: result.data as DataOf<C>,
      body,
      render: () => {
        rendered ??= renderMarkdown(body).then(({ html, headings }) => ({
          html,
          headings,
          Content: () => <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />,
        }));
        return rendered;
      },
    });
  }
  return entries;
}

const loadCollection = cache(readEntries) as <C extends CollectionName>(name: C) => CollectionEntry<C>[];

export async function getCollection<C extends CollectionName>(
  name: C,
  filter?: (entry: CollectionEntry<C>) => unknown,
): Promise<CollectionEntry<C>[]> {
  const entries = loadCollection(name);
  return filter ? entries.filter(filter) : [...entries];
}

export async function getEntry<C extends CollectionName>(name: C, slug: string) {
  return loadCollection(name).find((entry) => entry.slug === slug);
}
