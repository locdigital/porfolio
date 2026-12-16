import CommandSearchPalette from "../ui/command-search";
import type { CommandSearchItem } from "../../lib/command-search";
import {
  getGear,
  getPhotoLocations,
  getProjects,
} from "../../lib/content";
import { getWritingEntries } from "../../lib/writing";
import { getUiCopy } from "../../i18n/ui";
import { NETFLIX_MOVIES } from "../../data/netflix";
import { SPOTIFY_TRACKS } from "../../data/spotify";

export default async function CommandSearch(props: Record<string, any> & { children?: React.ReactNode }) {
const copy = getUiCopy();

const [projects, writing, photos, gear] = await Promise.all([
  getProjects(),
  getWritingEntries().then((entries) => entries.filter((entry) => entry.data.linkable !== false)),
  getPhotoLocations(),
  getGear(),
]);

const gearKeywords = [
  "setup equipment cameras lenses hardware",
  ...(gear?.sections ?? []).flatMap((section) => [
    section.title,
    ...section.items.map((item) => item.name),
  ]),
].join(" ");

const navigationItems: CommandSearchItem[] = [
  {
    title: copy.nav.overview,
    description: copy.search.navDescriptions.overview,
    href: "/",
    group: "Navigation",
    keywords: "home workspace portfolio dashboard",
  },
  {
    title: copy.nav.about,
    description: copy.search.navDescriptions.about,
    href: "/about",
    group: "Navigation",
    keywords: "profile bio experience story contact",
  },
  {
    title: copy.nav.work,
    description: copy.search.navDescriptions.work,
    href: "/work",
    group: "Navigation",
    keywords: "projects portfolio case studies clients",
  },
  {
    title: copy.nav.services,
    description: copy.search.navDescriptions.services,
    href: "/services",
    group: "Navigation",
    keywords: "consulting marketing retainer tiktok shop paid media",
  },
  {
    title: copy.nav.writing,
    description: copy.search.navDescriptions.writing,
    href: "/writing",
    group: "Navigation",
    keywords: "articles blog essays notes",
  },
  {
    title: copy.nav.gear,
    description: copy.search.navDescriptions.gear,
    href: "/gear",
    group: "Navigation",
    keywords: gearKeywords,
  },
];

const appItems: CommandSearchItem[] = [
  {
    title: "Workspace",
    description: copy.search.appDescriptions.workspace,
    href: "/",
    group: "Apps",
    keywords: "app desktop workspace home portfolio",
    appId: "workspace",
  },
  {
    title: copy.nav.photos,
    description: copy.search.appDescriptions.photos(photos.length),
    href: "/photos",
    group: "Apps",
    keywords: "app photos photography gallery albums trips camera",
    appId: "photos",
  },
  {
    title: "Spotify",
    description: copy.search.appDescriptions.spotify,
    href: "/music/spotify",
    group: "Apps",
    keywords: "app spotify music songs tracks playlist audio",
    appId: "spotify",
  },
  {
    title: "Netflix",
    description: copy.search.appDescriptions.netflix,
    href: "/entertainment/netflix",
    group: "Apps",
    keywords: "app netflix movies films cinema entertainment watch",
    appId: "netflix",
  },
];

const searchItems: CommandSearchItem[] = [
  ...appItems,
  ...navigationItems,
  ...projects.map((project) => ({
    title: project.client || project.title,
    description: project.summary,
    href: `/work/${project.slug}`,
    group: "Work" as const,
    keywords: [project.title, project.role, ...project.tools, ...project.skills]
      .filter(Boolean)
      .join(" "),
  })),
  ...writing.map((entry) => ({
    title: entry.data.title,
    description: entry.data.description,
    href: `/writing/${entry.slug}`,
    group: "Writing" as const,
    keywords: entry.data.category,
  })),
  ...photos.map((photo) => ({
    title: photo.name || photo.location,
    description: photo.headline || photo.description,
    href: `/photos/${photo.slug}`,
    group: "Photography" as const,
    keywords: [
      photo.location,
      photo.city,
      photo.province,
      photo.region,
      photo.country,
      ...(photo.alternateNames ?? []),
      ...(photo.tags ?? []),
    ]
      .filter(Boolean)
      .join(" "),
  })),
  ...NETFLIX_MOVIES.map((movie) => ({
    title: movie.title,
    description: `${movie.year} · ${movie.genres.join(", ")} — ${movie.synopsis}`,
    href: "/entertainment/netflix",
    group: "Netflix" as const,
    keywords: [movie.title, ...movie.genres, String(movie.year), "netflix movie film"].filter(Boolean).join(" "),
    appId: "netflix" as const,
  })),
  ...SPOTIFY_TRACKS.map((track) => ({
    title: track.title,
    description: `${track.artist} · ${track.album}`,
    href: "/music/spotify",
    group: "Spotify" as const,
    keywords: [track.title, track.artist, track.album, "spotify music song track"].filter(Boolean).join(" "),
    appId: "spotify" as const,
  })),
];

  return (
    <><CommandSearchPalette items={searchItems} /></>
  );
}
