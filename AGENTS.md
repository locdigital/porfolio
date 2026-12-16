# Workspace Guidelines

## Writing Article Thumbnails (Required)

For every new or updated article in `src/content/writing/*.md`, always generate the cover thumbnail in the **Photo + Staggered Headline Text** style (never chibi/pixel art):

- **Background**: Real landscape photograph from `public/assets/photos/<album>/` (prefer an unused photo matching the essay mood).
- **Overlay**: Two-line uppercase bold sans-serif headline at the bottom-left (`1920×1080` WebP):
  - Line 1: Black bar (`#070707`) with Amber Yellow text (`#FFC400`).
  - Line 2: Amber Yellow bar (`#FFC400`) with Black text (`#070707`).
- **Workflow**: Follow `.agents/skills/writing-thumbnail/SKILL.md` — add the entry to `scripts/generate-writing-thumbnails.mjs`, run `node scripts/generate-writing-thumbnails.mjs --slug=<slug>`, update `coverImage` in `src/content/writing/<slug>.md`, then run `node scripts/optimize-assets.mjs --scope=images --filter=images/writing/` and `node scripts/migrate-assets-to-r2.mjs`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
