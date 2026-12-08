/**
 * Read-only notes shown in the Notes app: the hand-written NOTES below.
 *
 * `body` uses a small Markdown subset, rendered line by line like Apple Notes:
 *   # Title · ## Heading · ### Subheading
 *   - bullet · 1. numbered · - [ ] / - [x] checklist (indent two spaces to nest)
 *   > quote · ``` code block ``` · --- divider · ![alt](/image.jpg)
 *   inline: **bold** · *italic* · `code` · [link](https://…)
 * The first line is the note's title; the next non-empty line is its preview.
 */
export interface NoteEntry {
  /** URL slug: /notes/<id>. */
  id: string;
  folder: string;
  /** ISO timestamps with an explicit offset. */
  createdAt: string;
  updatedAt: string;
  /** The timestamps carry a day only: show dates without a time. */
  dateOnly?: boolean;
  pinned?: boolean;
  tags?: string[];
  body: string;
}

/** Folder order in the sidebar; folders not listed here follow alphabetically. */
export const NOTE_FOLDERS: readonly string[] = ["Travel", "Photography"];

/** Account label above the folder list. */
export const NOTES_ACCOUNT = "iCloud";

/** Times and day groups are shown in this zone so server and browser agree. */
export const NOTES_TIME_ZONE = "Asia/Ho_Chi_Minh";

/** Hand-written notes, newest first. */
export const NOTES: NoteEntry[] = [
  {
    id: "solo-trip-checklist",
    folder: "Travel",
    createdAt: "2026-12-08T09:00:00+07:00",
    updatedAt: "2026-12-08T09:00:00+07:00",
    pinned: true,
    tags: ["solo", "checklist"],
    body: `# Solo Trip Checklist
Everything I sort out before heading somewhere on my own — so the trip is about the road, not the logistics.

## Before you go
- [ ] Share the full itinerary (route, stays, rough times) with one person back home
- [ ] Book the first night's stay in advance — never arrive somewhere new with nowhere to sleep
- [ ] Check the weather and road conditions for every leg, not just the destination
- [ ] Download offline maps for the whole region
- [ ] Save emergency numbers, your stays' addresses and a local contact in one note
- [ ] Tell your bank where you're going so cards don't get blocked

## Money
- Split cash and cards across two places: wallet + a hidden pouch
- Keep a small "emergency stash" you never touch unless something goes wrong
- One card for daily spending, one backup card kept separately

## Bag essentials
- [ ] Power bank (10,000–20,000 mAh) + short cables
- [ ] Basic first-aid kit: plasters, painkillers, stomach meds, motion-sickness pills
- [ ] Rain jacket or poncho — mountain weather turns in minutes
- [ ] Headlamp or small torch
- [ ] Refillable water bottle
- [ ] A light layer, even in the tropics: buses and night passes get cold
- [ ] Copies of ID — paper and a photo on your phone

## Staying safe on your own
- Send a quick "arrived" message at every stop
- Share live location on long rides or hikes
- Don't announce that you're alone, especially at night
- Trust your gut: if a place or person feels off, leave — no explanation needed
- Keep your phone above 30% before heading out after dark

## Make the most of it
- Leave gaps in the plan; the best moments are rarely scheduled
- Eat where locals queue
- Wake up early at least once — empty streets, soft light, nobody in your frame
- Journal a few lines each night; you'll forget more than you think

> Going alone isn't about being lonely. It's about moving at your own pace and noticing more.`,
  },
  {
    id: "choosing-the-right-lens",
    folder: "Photography",
    createdAt: "2026-12-06T20:30:00+07:00",
    updatedAt: "2026-12-06T20:30:00+07:00",
    tags: ["lens", "gear"],
    body: `# Choosing the Right Lens
A practical cheat sheet: which focal length for which situation, and what I actually reach for.

## Focal lengths in one glance
- **14–20mm (ultra-wide):** big landscapes, tight interiors, dramatic foregrounds
- **24–35mm (wide):** street, travel, environmental portraits — the "I was there" view
- **40–55mm (normal):** close to how the eye sees; honest, everyday storytelling
- **85–135mm (short tele):** portraits, flattering compression, clean backgrounds
- **200mm and up (tele):** wildlife, compressing mountain layers, details far away

## By situation
### Landscapes
- Wide (15–24mm) to fit everything in; get a strong foreground element
- Don't sleep on a telephoto: picking out layered ridges in haze often beats the wide shot
- Stop down to f/8–f/11 for sharpness front to back; use a tripod at dawn and dusk
- My pick: **NiSi 15mm f/4** for sunstars, **24-120mm f/4** for everything else

### Street & city
- 28–40mm keeps you close to the action without being too intrusive
- Small and quiet beats sharp and heavy — people react to big lenses
- Zone-focus at f/5.6–f/8 and shoot from the hip when needed
- My pick: **Nikkor Z 40mm f/2** — tiny, light, always on the camera

### Portraits
- 50–85mm for head-and-shoulders without distorting faces
- Shoot wide open (f/1.2–f/2) to separate the subject from the background
- 35mm for environmental portraits where the place matters as much as the person
- My pick: **Viltrox 85mm f/2** for portraits, **Voigtländer 35mm f/1.2** for mood

### Night & low light
- Fast primes (f/1.2–f/1.8) let in up to 4x more light than an f/4 zoom
- Prioritise stabilisation and a steady stance before raising ISO
- My pick: **Voigtländer 40mm f/1.2** — glow wide open, crisp stopped down

### Travel (one lens only)
- A 24-120mm or 24-70mm covers 90% of what you'll see
- Add one small fast prime for evenings and food — that's the whole kit
- Every extra lens is weight you carry up every hill

### Wildlife & far-away details
- 300mm+ and a fast shutter (1/1000s or quicker)
- Patience matters more than glass; learn where the subject will be
- My pick: **TTArtisan 500mm f/6.3** when I want to reach across a valley

## Quick rules
1. Zoom with your feet first — it changes perspective, not just framing
2. If you're unsure, take the lens you'll actually carry
3. Primes teach you to see; zooms help you not miss the moment
4. Buy lenses for the photos you take most, not the ones you imagine taking

> The best lens is the one that makes you want to go out and shoot.`,
  },
  {
    id: "solo-travel-abroad",
    folder: "Travel",
    createdAt: "2026-12-04T21:15:00+07:00",
    updatedAt: "2026-12-04T21:15:00+07:00",
    tags: ["solo", "abroad", "checklist"],
    body: `# Travelling Abroad Alone
What to prepare before your first solo trip overseas — paperwork, money, connectivity and peace of mind.

## Documents
- [ ] Passport valid for at least 6 months after your return date
- [ ] Visa or e-visa checked on the destination's **official** government site
- [ ] Return or onward ticket — some airlines and borders ask for it
- [ ] Printed + digital copies of passport, visa, bookings and insurance
- [ ] Travel insurance that covers medical care and emergency evacuation
- [ ] Hotel address for the first night written in the local language

## Money abroad
- [ ] A card with low foreign-transaction fees (or a multi-currency card)
- [ ] A small amount of local cash for the airport, taxi and first meal
- [ ] Note your bank's international hotline in case a card is blocked
- Always pay in the **local currency** when a card terminal offers a conversion
- Withdraw larger amounts less often to save on ATM fees

## Phone & internet
- [ ] eSIM or local SIM sorted before landing (check your phone supports it)
- [ ] Offline maps + an offline translation pack downloaded
- [ ] Ride-hailing and local transport apps installed for the country
- [ ] Two-factor codes still reachable without your home SIM

## Health
- [ ] Check recommended vaccinations a few weeks ahead
- [ ] Prescription meds in original packaging, with a copy of the prescription
- [ ] Save the address of the nearest hospital to your stay
- Drink bottled or filtered water if tap water isn't safe

## Arrival day
1. Get cash or confirm your card works before leaving the airport
2. Use the official taxi rank or a ride-hailing app — skip touts in arrivals
3. Message someone at home once you're checked in
4. Walk the neighbourhood in daylight to get your bearings

## Local know-how
- Learn five phrases: hello, thank you, sorry, how much, where is…
- Read up on dress codes for temples and religious sites
- Check tipping norms and common tourist scams for the country
- Register with your embassy's citizen service if it offers one

## Packing light
- One carry-on and a day bag — easier on trains, stairs and narrow streets
- Universal plug adapter
- Clothes you can layer and wash in a sink
- Leave space for whatever you'll bring home

> The first day abroad alone is the hardest. By the third, you'll wonder why you waited so long.`,
  },
];

/** Plain text of one Markdown-subset line: markers and inline syntax removed. */
export function plainNoteLine(line: string): string {
  return line
    .replace(/^\s*(#{1,3}\s+|[-*]\s+\[[ xX]\]\s+|[-*]\s+|\d+[.)]\s+|>\s?)/, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function meaningfulLines(note: NoteEntry): string[] {
  return note.body
    .split("\n")
    .filter((line) => !/^\s*(```|---\s*$)/.test(line))
    .map(plainNoteLine)
    .filter(Boolean);
}

export function getNoteTitle(note: NoteEntry): string {
  return meaningfulLines(note)[0] ?? "New Note";
}

/** The line after the title, or "" when the note has none. */
export function getNotePreview(note: NoteEntry): string {
  return meaningfulLines(note)[1] ?? "";
}

export function countNoteImages(note: NoteEntry): number {
  return (note.body.match(/!\[[^\]]*\]\([^)]*\)/g) ?? []).length;
}
