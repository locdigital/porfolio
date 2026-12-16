// Markdown → HTML with the site's Markdown defaults: GitHub-flavoured
// Markdown, smart punctuation, raw HTML allowed, and github-slugger heading ids.
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkSmartypants from "remark-smartypants";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { toString } from "hast-util-to-string";
import { visit } from "unist-util-visit";
import type { Root, Element } from "hast";

export type MarkdownHeading = { depth: number; slug: string; text: string };

export async function renderMarkdown(source: string) {
  const headings: MarkdownHeading[] = [];
  const collectHeadings = () => (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      const match = /^h([1-6])$/.exec(node.tagName);
      if (!match) return;
      const id = node.properties?.id;
      if (typeof id !== "string") return;
      headings.push({ depth: Number(match[1]), slug: id, text: toString(node) });
    });
  };
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkSmartypants)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(collectHeadings)
    .use(rehypeStringify)
    .process(source);
  return { html: String(file), headings };
}
