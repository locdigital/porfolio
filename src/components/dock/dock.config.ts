export type AppId = "netflix" | "spotify" | "photos" | "notes" | "workspace" | "photoshop";

export interface DockApplication {
  id: AppId;
  name: string;
  windowTitle: string;
  /** Canonical route for opening this app from the Dock. */
  route: string;
  icon: string;
  enabled: boolean;
  /** Optional subtle surface fill behind transparent icons. */
  iconBackground?: string;
  /** Use contain fit for icons with padding/geometry that must not be cropped. */
  iconFit?: "cover" | "contain";
  /**
   * Image size as a share of the icon frame (default 0.8 with iconBackground).
   * Lets artwork with more padding match the Photos flower, which fills ~76% of
   * the frame; values above 1 crop the image's own (matching) background.
   */
  iconScale?: number;
}

export type DockPosition = "left" | "bottom";

export interface DockMotionConfig {
  stiffness: number;
  damping: number;
  mass: number;
  maxScale: number;
  influenceRadius: number;
}

export const DEFAULT_DOCK_MOTION: DockMotionConfig = {
  stiffness: 320,
  damping: 26,
  mass: 0.75,
  maxScale: 1.32,
  influenceRadius: 96,
};

/**
 * Dock order: Netflix -> Spotify -> Photos -> Notes -> Workspace -> Photoshop
 */
export const DEFAULT_DOCK_APPS: DockApplication[] = [
  {
    id: "netflix",
    name: "Netflix",
    windowTitle: "Netflix — Personal Library",
    route: "/entertainment/netflix",
    icon: "/assets/dock/netflix.webp",
    enabled: true,
    // The "N" is 69.5% of its image's height: 1.09 makes it 76% of the frame.
    iconScale: 1.09,
    iconBackground: "#0A0A0A",
  },
  {
    id: "spotify",
    name: "Spotify",
    windowTitle: "Spotify — My Music",
    route: "/music/spotify",
    icon: "/assets/dock/spotify.webp",
    enabled: true,
    // The circle is 80.5% of its image: 0.94 makes it 76% of the frame.
    iconScale: 0.94,
    iconBackground: "#000000",
  },
  {
    id: "photos",
    name: "Photos",
    windowTitle: "Photos — Photography",
    route: "/photos",
    icon: "/assets/dock/photos.svg",
    enabled: true,
    iconBackground: "#FFFFFF",
  },
  {
    id: "notes",
    name: "Notes",
    windowTitle: "Notes",
    route: "/notes",
    icon: "/assets/dock/notes.svg",
    enabled: true,
  },
  {
    id: "workspace",
    name: "Workspace",
    windowTitle: "Phuc Loc Nguyen — Workspace",
    route: "/",
    // The site's apple-touch-icon with its grey circle cut away (the touch icon
    // itself is unchanged). The memoji fills this image, so 0.72 makes it 72%
    // of the frame: 30% larger than the 55% it had inside the circle.
    icon: "/assets/dock/workspace-memoji.png",
    enabled: true,
    iconBackground: "#121214",
    iconFit: "contain",
    iconScale: 0.72,
  },
  {
    id: "photoshop",
    name: "Photoshop",
    windowTitle: "Color Lab — Nikon Imaging Recipes",
    route: "/color-lab/nikon-recipes",
    icon: "/assets/dock/photoshop.png",
    enabled: false,
  },
];

export function getAppRoute(id: AppId): string {
  return DEFAULT_DOCK_APPS.find((app) => app.id === id)?.route ?? "/";
}
