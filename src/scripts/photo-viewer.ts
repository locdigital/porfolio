// Full-screen photo viewer in the style of Photos for the web: toolbar with date and
// "n of N", zoom slider, Info panel, prev/next arrows and a filmstrip. Shared by the
// Photos library grid and the album pages.

export interface ViewerPhoto {
  /** Large image shown in the stage. */
  src: string;
  /** Small image for the filmstrip (and as a placeholder while `src` loads). */
  thumb: string;
  alt: string;
  w: number;
  h: number;
  title?: string;
  story?: string;
  capturedAt?: string;
  timeZone?: string;
  location?: string;
  album?: string;
  /** Album page link, shown as "Open album" (left out on the album page itself). */
  href?: string;
  fileName?: string;
  format?: string;
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string | number;
}

export interface ViewerOptions {
  photos: ViewerPhoto[];
  index: number;
  author?: string;
  /** Called with the photo index when the viewer closes, e.g. to scroll it into view. */
  onClose?: (index: number) => void;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_ZOOM = 4;
const INFO_STORAGE_KEY = "pv-info-open";

const icon = (paths: string, size = 20) => {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = paths;
  return svg;
};

const ICONS = {
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  prev: '<path d="m15 18-6-6 6-6"/>',
  cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12.5 3.5 3.5 0 0 0 7 19h10.5Z"/><path d="m9 14 2 2 4-4"/>',
  pin: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
};

/**
 * Filled toolbar glyphs, drawn the way Photos for the web draws them: each path sits in
 * its own viewBox and is shifted by `t`; `size` is the rendered size in CSS pixels.
 */
type Glyph = { vb: [number, number]; t: [number, number]; size: [number, number]; d: string; extra?: string };

const glyph = ({ vb, t, size, d, extra = "" }: Glyph) => {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${vb[0]} ${vb[1]}`);
  svg.setAttribute("width", String(size[0]));
  svg.setAttribute("height", String(size[1]));
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("pv-glyph");
  svg.innerHTML = `<g transform="matrix(1 0 0 1 ${t[0]} ${t[1]})">${d ? `<path d="${d}"/>` : ""}${extra}</g>`;
  return svg;
};

const INFO_DOT = "M 58.9355 -51.7578 C 62.6953 -51.7578 65.625 -54.7363 65.625 -58.3984 C 65.625 -62.207 62.6953 -65.1367 58.9355 -65.1367 C 55.2734 -65.1367 52.2949 -62.207 52.2949 -58.3984 C 52.2949 -54.7363 55.2734 -51.7578 58.9355 -51.7578 Z M 50.5859 -8.69141 L 70.4102 -8.69141 C 72.6074 -8.69141 74.3652 -10.2539 74.3652 -12.5 C 74.3652 -14.5996 72.6074 -16.2598 70.4102 -16.2598 L 64.9902 -16.2598 L 64.9902 -39.3066 C 64.9902 -42.2363 63.5254 -44.1895 60.791 -44.1895 L 51.4648 -44.1895 C 49.2676 -44.1895 47.5586 -42.5293 47.5586 -40.4297 C 47.5586 -38.1836 49.2676 -36.5723 51.4648 -36.5723 L 56.4453 -36.5723 L 56.4453 -16.2598 L 50.5859 -16.2598 C 48.4375 -16.2598 46.6797 -14.5996 46.6797 -12.5 C 46.6797 -10.2539 48.4375 -8.69141 50.5859 -8.69141 Z";
const CIRCLE_RING = "M 59.2285 15.2344 C 86.9141 15.2344 109.766 -7.61719 109.766 -35.2539 C 109.766 -62.8906 86.8652 -85.7422 59.1797 -85.7422 C 31.543 -85.7422 8.74023 -62.8906 8.74023 -35.2539 C 8.74023 -7.61719 31.5918 15.2344 59.2285 15.2344 Z M 59.2285 5.17578 C 36.8164 5.17578 18.8965 -12.8418 18.8965 -35.2539 C 18.8965 -57.666 36.8164 -75.6348 59.1797 -75.6348 C 81.5918 -75.6348 99.6094 -57.666 99.6582 -35.2539 C 99.707 -12.8418 81.6406 5.17578 59.2285 5.17578 Z";
const CIRCLE_BOX = { vb: [101.0257568359375, 101.0244140625] as [number, number], t: [-8.740283203125045, 85.7421875] as [number, number], size: [16.49, 16.49] as [number, number] };

const GLYPHS = {
  back: {
    vb: [49.853515625, 86.6689453125],
    t: [-6.005883789062409, 78.564453125],
    size: [8.14, 14.15],
    d: "M 6.00586 -35.2539 C 6.00586 -33.5449 6.64062 -32.0801 8.00781 -30.8105 L 45.9961 6.39648 C 47.0703 7.4707 48.4375 8.05664 50.0488 8.05664 C 53.2715 8.05664 55.8594 5.51758 55.8594 2.24609 C 55.8594 0.634766 55.1758 -0.78125 54.1016 -1.9043 L 19.873 -35.2539 L 54.1016 -68.6035 C 55.1758 -69.7266 55.8594 -71.1914 55.8594 -72.7539 C 55.8594 -76.0254 53.2715 -78.5645 50.0488 -78.5645 C 48.4375 -78.5645 47.0703 -77.9785 45.9961 -76.9043 L 8.00781 -39.7461 C 6.64062 -38.4277 6.00586 -36.9629 6.00586 -35.2539 Z",
  },
  fullscreen: {
    vb: [94.091796875, 94.1904296875],
    t: [-12.45123046875, 82.3251953125],
    size: [15.36, 15.37],
    d: "M 17.8711 -41.3574 C 20.9473 -41.3574 23.2422 -43.6035 23.2422 -46.7285 L 23.2422 -50.1953 L 22.2168 -65.332 L 33.4961 -53.4668 L 47.4609 -39.4043 C 48.4863 -38.3301 49.8047 -37.8418 51.2207 -37.8418 C 54.541 -37.8418 56.9336 -40.0879 56.9336 -43.4082 C 56.9336 -44.9219 56.3477 -46.2402 55.3223 -47.3145 L 41.3086 -61.3281 L 29.3945 -72.5586 L 44.6289 -71.5332 L 48.4375 -71.5332 C 51.5137 -71.5332 53.8574 -73.7793 53.8574 -76.9043 C 53.8574 -80.0293 51.5625 -82.3242 48.4375 -82.3242 L 21.3379 -82.3242 C 15.7227 -82.3242 12.4512 -79.0527 12.4512 -73.4375 L 12.4512 -46.7285 C 12.4512 -43.6523 14.7461 -41.3574 17.8711 -41.3574 Z M 70.5566 11.8652 L 97.6562 11.8652 C 103.271 11.8652 106.543 8.59375 106.543 2.97852 L 106.543 -23.7305 C 106.543 -26.8066 104.199 -29.1016 101.123 -29.1016 C 98.0469 -29.1016 95.752 -26.8555 95.752 -23.7305 L 95.752 -20.2637 L 96.7773 -5.12695 L 85.498 -16.9922 L 71.5332 -31.0547 C 70.5078 -32.1289 69.1895 -32.6172 67.7246 -32.6172 C 64.4043 -32.6172 62.0117 -30.3711 62.0117 -27.0508 C 62.0117 -25.5371 62.5977 -24.1699 63.6719 -23.1445 L 77.6855 -9.13086 L 89.5996 2.09961 L 74.3652 1.07422 L 70.5566 1.07422 C 67.4316 1.07422 65.1367 3.32031 65.1367 6.44531 C 65.1367 9.57031 67.4316 11.8652 70.5566 11.8652 Z",
  },
  minus: {
    vb: [82.666015625, 13.0380859375],
    t: [-12.451152343749982, 41.7490234375],
    size: [9.97, 1.57],
    d: "M 18.8477 -28.7109 L 88.7207 -28.7109 C 92.1387 -28.7109 95.1172 -31.6406 95.1172 -35.2051 C 95.1172 -38.7207 92.1387 -41.6992 88.7207 -41.6992 L 18.8477 -41.6992 C 15.5273 -41.6992 12.4512 -38.7207 12.4512 -35.2051 C 12.4512 -31.6406 15.5273 -28.7109 18.8477 -28.7109 Z",
  },
  plus: {
    vb: [82.8126220703125, 82.8603515625],
    t: [-12.451206054687418, 76.66015625],
    size: [9.99, 10],
    d: "M 18.9453 -28.7598 L 47.3633 -28.7598 L 47.3633 -0.341797 C 47.3633 3.22266 50.293 6.15234 53.8574 6.15234 C 57.4219 6.15234 60.3516 3.22266 60.3516 -0.341797 L 60.3516 -28.7598 L 88.7695 -28.7598 C 92.334 -28.7598 95.2637 -31.6406 95.2637 -35.2539 C 95.2637 -38.8184 92.334 -41.748 88.7695 -41.748 L 60.3516 -41.748 L 60.3516 -70.166 C 60.3516 -73.7305 57.4219 -76.6602 53.8574 -76.6602 C 50.293 -76.6602 47.3633 -73.7305 47.3633 -70.166 L 47.3633 -41.748 L 18.9453 -41.748 C 15.3809 -41.748 12.4512 -38.8184 12.4512 -35.2539 C 12.4512 -31.6406 15.3809 -28.7598 18.9453 -28.7598 Z",
  },
  info: { ...CIRCLE_BOX, d: `${CIRCLE_RING} ${INFO_DOT}` },
  infoFilled: {
    ...CIRCLE_BOX,
    d: "",
    extra: `<circle cx="59.25" cy="-35.25" r="50.5"/><path fill="#fff" d="${INFO_DOT}"/>`,
  },
  download: {
    vb: [124.8048095703125, 121.3388671875],
    t: [-8.740268554687418, 95.8994140625],
    size: [20.37, 19.8],
    d: "M 85.9375 -14.209 L 85.9375 -4.44336 L 108.838 -4.44336 C 124.17 -4.44336 133.545 -13.5254 133.545 -25.9277 C 133.545 -36.2793 127.637 -44.6289 117.92 -48.4863 C 117.969 -70.5566 102.051 -86.4746 81.5918 -86.4746 C 68.6035 -86.4746 58.8379 -79.7852 52.7344 -70.9473 C 41.0645 -73.8281 27.2949 -64.9902 26.8066 -51.2207 C 15.625 -49.3164 8.74023 -40.0391 8.74023 -28.2227 C 8.74023 -15.0879 18.75 -4.44336 35.0098 -4.44336 L 56.1523 -4.44336 L 56.1523 -14.209 L 35.0098 -14.209 C 24.3652 -14.209 18.6035 -20.5566 18.6035 -28.418 C 18.6035 -37.5488 24.6094 -43.9453 34.5703 -43.9453 C 35.3027 -43.9453 35.5957 -44.3359 35.5469 -45.0195 C 35.2539 -59.5703 45.6543 -64.2578 56.1523 -61.1816 C 56.7871 -61.0352 57.1777 -61.1328 57.4707 -61.6699 C 62.1582 -70.2148 69.4336 -76.7578 81.543 -76.7578 C 96.875 -76.7578 107.812 -64.5996 108.545 -50.3906 C 108.691 -47.8027 108.496 -44.9219 108.301 -42.5781 C 108.203 -41.8945 108.496 -41.5039 109.131 -41.4062 C 118.066 -39.6973 123.682 -34.5215 123.682 -26.3672 C 123.682 -19.2383 118.701 -14.209 108.643 -14.209 Z M 71.0449 25.4395 C 72.2656 25.4395 73.291 25 74.5117 23.877 L 90.918 8.44727 C 91.7969 7.66602 92.2363 6.73828 92.2363 5.56641 C 92.2363 3.27148 90.3809 1.61133 88.1348 1.61133 C 87.0117 1.61133 85.8887 2.09961 85.0586 2.97852 L 78.2715 9.81445 L 75.1465 13.4277 L 75.6348 6.20117 L 75.6348 -35.6934 C 75.6348 -38.0859 73.584 -40.1855 71.0449 -40.1855 C 68.5547 -40.1855 66.4551 -38.0859 66.4551 -35.6934 L 66.4551 6.20117 L 66.9922 13.4277 L 63.8184 9.81445 L 57.0312 2.97852 C 56.2012 2.09961 55.0781 1.61133 53.9551 1.61133 C 51.709 1.61133 49.9023 3.27148 49.9023 5.56641 C 49.9023 6.73828 50.293 7.66602 51.1719 8.44727 L 67.5781 23.877 C 68.7988 25 69.873 25.4395 71.0449 25.4395 Z",
  },
  more: {
    ...CIRCLE_BOX,
    d: `${CIRCLE_RING} M 36.5234 -27.8809 C 40.5762 -27.8809 43.8965 -31.1523 43.8965 -35.2539 C 43.8965 -39.3066 40.5273 -42.627 36.5234 -42.627 C 32.4219 -42.627 29.1016 -39.3066 29.1016 -35.2539 C 29.1016 -31.1523 32.4219 -27.8809 36.5234 -27.8809 Z M 59.1797 -27.8809 C 63.2324 -27.8809 66.5527 -31.1523 66.5527 -35.2539 C 66.5527 -39.3066 63.2324 -42.627 59.1797 -42.627 C 55.127 -42.627 51.8066 -39.3066 51.8066 -35.2539 C 51.8066 -31.1523 55.127 -27.8809 59.1797 -27.8809 Z M 81.8359 -27.8809 C 85.9375 -27.8809 89.209 -31.1523 89.209 -35.2539 C 89.209 -39.3066 85.9375 -42.627 81.8359 -42.627 C 77.7832 -42.627 74.4629 -39.3066 74.4629 -35.2539 C 74.4629 -31.1523 77.7832 -27.8809 81.8359 -27.8809 Z`,
  },
} satisfies Record<string, Glyph>;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const iconButton = (label: string, paths: string | Glyph, className = "pv-icon-btn") => {
  const btn = el("button", className);
  btn.type = "button";
  btn.setAttribute("aria-label", label);
  btn.title = label;
  btn.appendChild(typeof paths === "string" ? icon(paths) : glyph(paths));
  return btn;
};

/**
 * Splits an EXIF-style timestamp into a Date and the zone to format it in. With an offset
 * and a known IANA zone the instant is converted; otherwise the camera's wall clock is kept
 * (formatted as UTC so the browser's own zone never shifts it).
 */
function parseCapture(value?: string, timeZone?: string): { date: Date; zone: string; hasTime: boolean } | null {
  if (!value) return null;
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/.exec(value.trim());
  if (!match) return null;
  const [, day, clock, offset] = match;
  if (clock && offset && timeZone) {
    const date = new Date(value.trim().replace(" ", "T"));
    if (Number.isFinite(date.getTime())) {
      try {
        new Intl.DateTimeFormat("en-US", { timeZone }).format(date);
        return { date, zone: timeZone, hasTime: true };
      } catch {}
    }
  }
  const date = new Date(`${day}T${clock || "00:00"}:00Z`);
  return Number.isFinite(date.getTime()) ? { date, zone: "UTC", hasTime: Boolean(clock) } : null;
}

function formatTitle(photo: ViewerPhoto) {
  const parsed = parseCapture(photo.capturedAt, photo.timeZone);
  if (!parsed) return photo.title || photo.album || "";
  const { date, zone, hasTime } = parsed;
  const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: zone }).format(date);
  if (!hasTime) return day;
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: zone }).format(date);
  return `${day} at ${time}`;
}

function formatInfoDate(photo: ViewerPhoto) {
  const parsed = parseCapture(photo.capturedAt, photo.timeZone);
  if (!parsed) return "";
  const { date, zone, hasTime } = parsed;
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: zone }).format(date);
  const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: zone }).format(date);
  const parts = [weekday, day];
  if (hasTime) parts.push(new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: zone }).format(date));
  return parts.join(" · ");
}

const withUnit = (value: string | number | undefined, unit: string, prefix = "") => {
  if (value === undefined || value === null || value === "") return "";
  const text = String(value).trim();
  if (prefix && text.toLowerCase().startsWith(prefix.toLowerCase())) return text;
  if (unit && text.toLowerCase().endsWith(unit.trim().toLowerCase())) return `${prefix}${text}`;
  return `${prefix}${text}${unit}`;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .join("")
    .toUpperCase();

let activeViewer: { close: () => void } | null = null;

export function openPhotoViewer({ photos, index: startIndex, author = "Phuc Loc Nguyen", onClose }: ViewerOptions) {
  if (photos.length === 0) return;
  activeViewer?.close();

  let index = Math.max(0, Math.min(photos.length - 1, startIndex));
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let infoOpen = false;
  try {
    infoOpen = localStorage.getItem(INFO_STORAGE_KEY) === "1";
  } catch {}

  const controller = new AbortController();
  const { signal } = controller;
  const previousFocus = document.activeElement as HTMLElement | null;
  const previousOverflow = document.body.style.overflow;

  // ── Structure ────────────────────────────────────────────────────────────
  const root = el("div", "pv");
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Photo viewer");
  root.tabIndex = -1;

  const bar = el("header", "pv-bar");
  const barLeft = el("div", "pv-bar-side pv-bar-left");
  const closeBtn = iconButton("Navigate back", GLYPHS.back);
  const fullscreenBtn = iconButton("View full screen", GLYPHS.fullscreen);
  const zoomWrap = el("div", "pv-zoom");
  const zoomOut = iconButton("Zoom out", GLYPHS.minus, "pv-zoom-btn");
  const zoomSlider = el("input", "pv-zoom-slider");
  zoomSlider.type = "range";
  zoomSlider.min = "1";
  zoomSlider.max = String(MAX_ZOOM);
  zoomSlider.step = "0.01";
  zoomSlider.value = "1";
  zoomSlider.setAttribute("aria-label", "Zoom");
  const zoomIn = iconButton("Zoom in", GLYPHS.plus, "pv-zoom-btn");
  zoomWrap.append(zoomOut, zoomSlider, zoomIn);
  barLeft.append(closeBtn);
  if (document.fullscreenEnabled) barLeft.append(fullscreenBtn);
  barLeft.append(zoomWrap);

  const barCenter = el("div", "pv-bar-center");
  const titleEl = el("div", "pv-title");
  const countEl = el("div", "pv-count");
  countEl.setAttribute("aria-live", "polite");
  barCenter.append(titleEl, countEl);

  const barRight = el("div", "pv-bar-side pv-bar-right");
  const infoBtn = iconButton("Get info about this photo", GLYPHS.info);
  infoBtn.setAttribute("aria-pressed", "false");
  const downloadBtn = iconButton("Download", GLYPHS.download);
  const moreWrap = el("div", "pv-more");
  const moreBtn = iconButton("More…", GLYPHS.more);
  moreBtn.setAttribute("aria-haspopup", "menu");
  moreBtn.setAttribute("aria-expanded", "false");
  const moreMenu = el("div", "pv-menu");
  moreMenu.setAttribute("role", "menu");
  moreMenu.hidden = true;
  const menuItem = (label: string) => {
    const item = el("button", "pv-menu-item", label);
    item.type = "button";
    item.setAttribute("role", "menuitem");
    return item;
  };
  const albumItem = menuItem("Open album");
  const originalItem = menuItem("Open original");
  const copyItem = menuItem("Copy link");
  moreMenu.append(albumItem, originalItem, copyItem);
  moreWrap.append(moreBtn, moreMenu);
  barRight.append(infoBtn, downloadBtn, moreWrap);
  bar.append(barLeft, barCenter, barRight);

  const stage = el("div", "pv-stage");
  const frame = el("div", "pv-frame");
  const placeholder = el("img", "pv-img pv-img--placeholder");
  placeholder.alt = "";
  placeholder.setAttribute("aria-hidden", "true");
  const image = el("img", "pv-img");
  image.decoding = "async";
  image.draggable = false;
  frame.append(placeholder, image);
  const prevBtn = iconButton("Previous photo", ICONS.prev, "pv-nav pv-nav--prev");
  const nextBtn = iconButton("Next photo", ICONS.next, "pv-nav pv-nav--next");
  stage.append(frame, prevBtn, nextBtn);

  const info = el("aside", "pv-info");
  info.setAttribute("aria-label", "Info");
  const infoHead = el("div", "pv-info-head");
  const infoClose = iconButton("Close info", ICONS.close, "pv-info-close");
  infoHead.append(infoClose, el("h2", "pv-info-title", "Info"));
  const infoBody = el("div", "pv-info-body");
  info.append(infoHead, infoBody);

  const strip = el("nav", "pv-strip");
  strip.setAttribute("aria-label", "Photos");
  const stripTrack = el("div", "pv-strip-track");
  strip.appendChild(stripTrack);

  root.append(bar, stage, info, strip);

  // ── Filmstrip ────────────────────────────────────────────────────────────
  const thumbs = photos.map((photo, i) => {
    const btn = el("button", "pv-thumb");
    btn.type = "button";
    btn.setAttribute("aria-label", `${photo.title || photo.alt} (${i + 1} of ${photos.length})`);
    btn.style.setProperty("--pv-ar", String(photo.w / Math.max(1, photo.h)));
    const img = el("img");
    img.src = photo.thumb;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    btn.appendChild(img);
    btn.addEventListener("click", () => show(i), { signal });
    stripTrack.appendChild(btn);
    return btn;
  });

  // ── Zoom & pan ───────────────────────────────────────────────────────────
  const clampPan = () => {
    if (zoom <= 1) {
      panX = 0;
      panY = 0;
      return;
    }
    // offsetWidth/Height are the untransformed layout size of the fitted photo.
    const maxX = Math.max(0, (frame.offsetWidth * zoom - stage.clientWidth) / 2);
    const maxY = Math.max(0, (frame.offsetHeight * zoom - stage.clientHeight) / 2);
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
  };

  const applyTransform = () => {
    clampPan();
    frame.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`;
    root.classList.toggle("is-zoomed", zoom > 1.001);
    zoomSlider.value = String(zoom);
    zoomOut.disabled = zoom <= 1.001;
    zoomIn.disabled = zoom >= MAX_ZOOM - 0.001;
    zoomSlider.style.setProperty("--pv-fill", `${((zoom - 1) / (MAX_ZOOM - 1)) * 100}%`);
  };

  const setZoom = (value: number, origin?: { x: number; y: number }) => {
    const next = Math.max(1, Math.min(MAX_ZOOM, value));
    if (origin) {
      // Keep the point under the cursor fixed while zooming.
      const stageRect = stage.getBoundingClientRect();
      const cx = origin.x - (stageRect.left + stageRect.width / 2);
      const cy = origin.y - (stageRect.top + stageRect.height / 2);
      const ratio = next / zoom;
      panX = cx - (cx - panX) * ratio;
      panY = cy - (cy - panY) * ratio;
    }
    zoom = next;
    applyTransform();
  };

  const resetZoom = () => {
    zoom = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  };

  zoomSlider.addEventListener("input", () => setZoom(Number(zoomSlider.value)), { signal });
  zoomOut.addEventListener("click", () => setZoom(zoom - 0.5), { signal });
  zoomIn.addEventListener("click", () => setZoom(zoom + 0.5), { signal });

  stage.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        setZoom(zoom * Math.exp(-event.deltaY * 0.01), { x: event.clientX, y: event.clientY });
      } else if (zoom > 1) {
        event.preventDefault();
        panX -= event.deltaX;
        panY -= event.deltaY;
        applyTransform();
      }
    },
    { signal, passive: false },
  );

  stage.addEventListener(
    "dblclick",
    (event) => {
      if ((event.target as HTMLElement).closest(".pv-nav")) return;
      if (zoom > 1) resetZoom();
      else setZoom(2, { x: event.clientX, y: event.clientY });
    },
    { signal },
  );

  // Prev/next arrows appear only when the mouse is within an edge zone of the stage.
  const EDGE_ZONE = 160;
  const setNear = (prev: boolean, next: boolean) => {
    stage.classList.toggle("is-near-prev", prev);
    stage.classList.toggle("is-near-next", next);
  };
  stage.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      const zone = Math.min(EDGE_ZONE, rect.width * 0.25);
      setNear(event.clientX - rect.left <= zone, rect.right - event.clientX <= zone);
    },
    { signal },
  );
  stage.addEventListener("pointerleave", () => setNear(false, false), { signal });

  // Drag to pan when zoomed; horizontal swipe to change photo when not.
  let drag: { id: number; x: number; y: number; panX: number; panY: number; t: number } | null = null;
  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 || (event.target as HTMLElement).closest(".pv-nav")) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, panX, panY, t: performance.now() };
      stage.setPointerCapture(event.pointerId);
      if (zoom > 1) root.classList.add("is-panning");
    },
    { signal },
  );
  stage.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (zoom > 1) {
        panX = drag.panX + dx;
        panY = drag.panY + dy;
        applyTransform();
      } else if (event.pointerType !== "mouse") {
        frame.style.transform = `translate3d(${dx}px, 0, 0)`;
      }
    },
    { signal },
  );
  const endDrag = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const quick = performance.now() - drag.t < 600;
    drag = null;
    root.classList.remove("is-panning");
    if (zoom > 1 || event.pointerType === "mouse") return;
    if (quick && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1));
    } else {
      applyTransform();
    }
  };
  stage.addEventListener("pointerup", endDrag, { signal });
  stage.addEventListener("pointercancel", endDrag, { signal });

  // ── Info panel ───────────────────────────────────────────────────────────
  const renderInfo = (photo: ViewerPhoto) => {
    const cards: HTMLElement[] = [];

    const byCard = el("div", "pv-card pv-card--author");
    const avatar = el("span", "pv-avatar", initials(author));
    avatar.setAttribute("aria-hidden", "true");
    const byText = el("div", "pv-card-text");
    byText.append(el("div", "pv-strong", `Photo by ${author}`));
    if (photo.album) byText.append(el("div", "pv-muted", photo.album));
    byCard.append(avatar, byText);
    cards.push(byCard);

    const meta = el("div", "pv-card pv-card--meta");
    const dateText = formatInfoDate(photo);
    if (dateText || photo.fileName) {
      const row = el("div", "pv-row");
      if (dateText) row.append(el("div", "pv-strong", dateText));
      if (photo.fileName) {
        const file = el("div", "pv-file");
        file.append(icon(ICONS.cloud, 18), el("span", "", photo.fileName));
        row.append(file);
      }
      meta.append(row);
    }

    const badge = photo.format ? el("span", "pv-badge", photo.format) : null;
    if (photo.camera) {
      const camRow = el("div", "pv-row pv-row--split");
      camRow.append(el("div", "pv-strong", photo.camera));
      if (badge) camRow.append(badge);
      meta.append(camRow);
    }

    const megapixels = (photo.w * photo.h) / 1_000_000;
    const specs = el("div", "pv-row pv-row--small");
    if (photo.lens) specs.append(el("div", "", photo.lens));
    const size = el("div", "", `${megapixels >= 10 ? Math.round(megapixels) : megapixels.toFixed(1)} MP · ${photo.w} × ${photo.h}`);
    if (!photo.camera && badge) {
      specs.classList.add("pv-row--split");
      specs.append(size, badge);
    } else {
      specs.append(size);
    }
    meta.append(specs);

    const exposure = [
      withUnit(photo.iso, "", "ISO "),
      withUnit(photo.focalLength, " mm"),
      withUnit(photo.aperture, "", "ƒ"),
      withUnit(photo.shutterSpeed, " s"),
    ].filter(Boolean);
    if (exposure.length > 0) {
      const row = el("div", "pv-row pv-exif");
      exposure.forEach((value) => row.append(el("span", "", value)));
      meta.append(row);
    }
    cards.push(meta);

    if (photo.title || photo.story || photo.location) {
      const about = el("div", "pv-card pv-card--about");
      if (photo.title) about.append(el("div", "pv-strong", photo.title));
      if (photo.story) about.append(el("p", "pv-story", photo.story));
      if (photo.location) {
        const place = el("div", "pv-place");
        place.append(icon(ICONS.pin, 16), el("span", "", photo.location));
        about.append(place);
      }
      cards.push(about);
    }

    infoBody.replaceChildren(...cards);
  };

  const setInfo = (open: boolean) => {
    infoOpen = open;
    root.classList.toggle("is-info-open", open);
    infoBtn.setAttribute("aria-pressed", String(open));
    infoBtn.replaceChildren(glyph(open ? GLYPHS.infoFilled : GLYPHS.info));
    try {
      localStorage.setItem(INFO_STORAGE_KEY, open ? "1" : "0");
    } catch {}
  };
  infoBtn.addEventListener("click", () => setInfo(!infoOpen), { signal });
  infoClose.addEventListener("click", () => setInfo(false), { signal });

  // ── Navigation ───────────────────────────────────────────────────────────
  const preload = (i: number) => {
    const photo = photos[i];
    if (!photo) return;
    const img = new Image();
    img.decoding = "async";
    img.src = photo.src;
  };

  function show(nextIndex: number) {
    if (nextIndex < 0 || nextIndex >= photos.length) {
      applyTransform();
      return;
    }
    index = nextIndex;
    const photo = photos[index];
    resetZoom();

    frame.style.aspectRatio = `${photo.w} / ${photo.h}`;
    stage.style.setProperty("--pv-ar", String(photo.w / Math.max(1, photo.h)));
    placeholder.src = photo.thumb;
    root.classList.add("is-loading");
    image.alt = photo.alt;
    image.width = photo.w;
    image.height = photo.h;
    image.src = photo.src;
    if (image.complete && image.naturalWidth > 0) root.classList.remove("is-loading");

    titleEl.textContent = formatTitle(photo);
    countEl.textContent = `${index + 1} of ${photos.length}`;
    albumItem.hidden = !photo.href;
    prevBtn.hidden = index === 0;
    nextBtn.hidden = index === photos.length - 1;

    thumbs.forEach((thumb, i) => {
      const current = i === index;
      thumb.classList.toggle("is-active", current);
      if (current) thumb.setAttribute("aria-current", "true");
      else thumb.removeAttribute("aria-current");
    });
    const activeThumb = thumbs[index];
    if (activeThumb) {
      const targetLeft = activeThumb.offsetLeft + activeThumb.offsetWidth / 2 - strip.clientWidth / 2;
      strip.scrollTo({ left: targetLeft, behavior: root.isConnected ? "smooth" : "auto" });
    }

    renderInfo(photo);
    preload(index + 1);
    preload(index - 1);
  }

  image.addEventListener("load", () => root.classList.remove("is-loading"), { signal });
  image.addEventListener("error", () => root.classList.remove("is-loading"), { signal });
  prevBtn.addEventListener("click", () => show(index - 1), { signal });
  nextBtn.addEventListener("click", () => show(index + 1), { signal });

  // ── Download & More menu ─────────────────────────────────────────────────
  const fileNameFor = (photo: ViewerPhoto) => {
    const ext = (/\.([a-z0-9]+)(?:[?#].*)?$/i.exec(photo.src)?.[1] || photo.format || "webp").toLowerCase();
    return `${photo.fileName || photo.title || "photo"}.${ext}`;
  };
  downloadBtn.addEventListener(
    "click",
    async () => {
      const photo = photos[index];
      try {
        const response = await fetch(photo.src, { mode: "cors" });
        if (!response.ok) throw new Error(String(response.status));
        const url = URL.createObjectURL(await response.blob());
        const link = el("a");
        link.href = url;
        link.download = fileNameFor(photo);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      } catch {
        // The image host may not allow cross-origin reads: open it so it can be saved.
        window.open(photo.src, "_blank", "noopener");
      }
    },
    { signal },
  );

  const setMenu = (open: boolean) => {
    moreMenu.hidden = !open;
    moreBtn.setAttribute("aria-expanded", String(open));
    moreBtn.classList.toggle("is-active", open);
    if (open) moreMenu.querySelector<HTMLElement>(".pv-menu-item:not([hidden])")?.focus();
  };
  moreBtn.addEventListener("click", () => setMenu(moreMenu.hidden), { signal });
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!moreMenu.hidden && !moreWrap.contains(event.target as Node)) setMenu(false);
    },
    { signal },
  );
  albumItem.addEventListener(
    "click",
    () => {
      const href = photos[index].href;
      if (!href) return;
      close();
      window.location.assign(href);
    },
    { signal },
  );
  originalItem.addEventListener(
    "click",
    () => {
      setMenu(false);
      window.open(photos[index].src, "_blank", "noopener");
    },
    { signal },
  );
  copyItem.addEventListener(
    "click",
    () => {
      const photo = photos[index];
      const link = new URL(photo.href || window.location.href, window.location.href).toString();
      void navigator.clipboard?.writeText(link).catch(() => {});
      copyItem.textContent = "Copied";
      window.setTimeout(() => {
        copyItem.textContent = "Copy link";
        setMenu(false);
      }, 900);
    },
    { signal },
  );

  // ── Full screen ──────────────────────────────────────────────────────────
  const syncFullscreen = () => {
    const isFull = document.fullscreenElement === root;
    fullscreenBtn.classList.toggle("is-active", isFull);
    fullscreenBtn.setAttribute("aria-label", isFull ? "Exit full screen" : "View full screen");
    fullscreenBtn.title = isFull ? "Exit full screen" : "View full screen";
  };
  fullscreenBtn.addEventListener(
    "click",
    () => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      else void root.requestFullscreen().catch(() => {});
    },
    { signal },
  );
  document.addEventListener("fullscreenchange", syncFullscreen, { signal });

  // ── Keyboard ─────────────────────────────────────────────────────────────
  document.addEventListener(
    "keydown",
    (event) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" && target !== zoomSlider) return;
      if (event.key === "Escape") {
        if (!moreMenu.hidden) {
          event.preventDefault();
          setMenu(false);
          moreBtn.focus();
          return;
        }
        if (document.fullscreenElement) return; // the browser leaves full screen first
        event.preventDefault();
        close();
      } else if (event.key === "ArrowRight" && target !== zoomSlider) {
        event.preventDefault();
        show(index + 1);
      } else if (event.key === "ArrowLeft" && target !== zoomSlider) {
        event.preventDefault();
        show(index - 1);
      } else if (event.key === "i" && !event.metaKey && !event.ctrlKey) {
        setInfo(!infoOpen);
      } else if ((event.key === "+" || event.key === "=") && !event.metaKey && !event.ctrlKey) {
        setZoom(zoom + 0.5);
      } else if (event.key === "-" && !event.metaKey && !event.ctrlKey) {
        setZoom(zoom - 0.5);
      } else if (event.key === "Tab") {
        // Keep focus inside the dialog.
        const focusable = Array.from(
          root.querySelectorAll<HTMLElement>("button:not([hidden]), a[href]:not([hidden]), input"),
        ).filter((node) => node.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    },
    { signal },
  );

  window.addEventListener("resize", () => applyTransform(), { signal });

  // ── Open / close ─────────────────────────────────────────────────────────
  function close() {
    if (!root.isConnected) return;
    controller.abort();
    if (document.fullscreenElement === root) void document.exitFullscreen().catch(() => {});
    document.body.style.overflow = previousOverflow;
    root.classList.remove("is-open");
    const finish = () => root.remove();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else window.setTimeout(finish, 180);
    if (activeViewer === handle) activeViewer = null;
    previousFocus?.focus?.({ preventScroll: true });
    onClose?.(index);
  }
  closeBtn.addEventListener("click", close, { signal });

  const handle = { close };
  activeViewer = handle;

  setInfo(infoOpen);
  document.body.style.overflow = "hidden";
  document.body.appendChild(root);
  show(index);
  requestAnimationFrame(() => {
    root.classList.add("is-open");
    root.focus({ preventScroll: true });
  });

  return handle;
}

/** Closes the open viewer, if any (used before client-side navigations). */
export function closePhotoViewer() {
  activeViewer?.close();
}
