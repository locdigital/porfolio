# Motion layer

Subtle GSAP interactions layered on the existing UI. At rest every page is unchanged:
each effect either ends on the original styles or uses a temporary element that is removed.

## Where things live

| Piece | File |
| --- | --- |
| Tokens, feature flags, reduced-motion helpers, lazy GSAP loader | `src/lib/motion/config.ts` |
| CSS mirror of the tokens (entrances that start before JS) | `src/styles/motion-tokens.css` (“GSAP motion layer”) |
| Overlay + entrance styles | `src/styles/motion-layer.css` |
| Bootstrap (loaded by `ClientScripts` after hydration) | `src/scripts/motion/index.ts` |
| 01 Sliding nav indicator (Workspace + Photos sidebars) | `src/scripts/motion/nav-indicator.ts` |
| 02 Text mask reveal / homepage intro | CSS only, `motion-layer.css`; first-visit flag in `boot-script.ts` |
| 03 Dynamic Island | `src/lib/notify.ts` (API), `src/scripts/motion/dynamic-island.ts` |
| 04 Floating preview (homepage Work rows) | `src/scripts/motion/floating-preview.ts`; images set via `preview` in `HomePage.tsx` |
| 05 Photos: viewer open/close | `src/scripts/motion/viewer-transition.ts` (used by `photo-viewer.ts`) |
| 05 Photos: album title shared element | `src/scripts/motion/shared-title.ts` |
| 05 Photos: Years/Months/All + filter Flip | `src/scripts/motion/layout-flip.ts` (used by `PhotosIndexPage.script.client.ts`) |
| 06 Command palette motion | `src/components/ui/command-motion.tsx`, actions in `command-search.tsx` |

## Notifications

```ts
import { notify, NOTIFY_MESSAGES } from "@/lib/notify";
notify({ type: "success", message: NOTIFY_MESSAGES.linkCopied }); // success | error | info | warning
```

Call it only after the action really succeeded or failed. One pill at a time; identical
messages restart the timer; an error is never replaced by a confirmation.
Passive “personality” messages are in `personalityMessages` (disabled).

## Tuning

- Durations, eases, distances, staggers: `motion` in `src/lib/motion/config.ts`.
- CSS entrances (heading reveal, homepage intro, palette): `--motion-*` variables at the
  end of `src/styles/motion-tokens.css`.

## Turning a feature off

Set its flag to `false` in `motionFeatures` (`src/lib/motion/config.ts`). The text reveal
is CSS: to remove it, delete section “02” in `motion-layer.css`.

## Behaviour notes

- `prefers-reduced-motion: reduce`: no movement, tilt, stagger or shared elements; the
  island and palette still work with plain fades/instant states. Read live per animation.
- Floating previews only run for `(hover: hover) and (pointer: fine)`.
- Back/Forward never replays page entrances (`data-motion-static`). Next.js renders a
  traversal before `popstate`, so `onHistoryTraverse()` in `lib/navigation.ts` uses the
  Navigation API (`navigate` with `traverse`), with `popstate` as fallback.
- GSAP (~28 KB gzip) loads in idle time after hydration; Flip only on Photos.

## Known limitations

- No dark mode, CV file or share button exists on the site, so “Lights out / Hello
  sunshine / Taking Lộc with you?” are not wired. “Share this page” appears in the palette
  only where `navigator.share` exists.
- Floating previews exist for PlayAh! and POPS Worldwide only (their mockups, resized to
  560 px in `public/images/work-mockups-premium/preview/`). SONY and Asia Strategic
  Holdings have no project image in the repo.
- Albums are folder icons (no cover image), so the album transition moves the album name
  into the album title rather than an image.
- cmdk 1.1 never re-sorts groups, so while searching the palette lists actions first.
