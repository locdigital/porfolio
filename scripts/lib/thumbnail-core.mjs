/**
 * Pure (no I/O) building blocks for the Pexels writing-thumbnail pipeline:
 * frontmatter parsing, semantic query generation and candidate ranking.
 *
 * Everything here is deterministic so the same article + the same Pexels
 * response always resolves to the same photo. Tested in
 * src/lib/writing-thumbnails.test.ts.
 */

// ---------------------------------------------------------------------------
// Frontmatter
// ---------------------------------------------------------------------------

function parseScalar(raw) {
  const value = raw.trim();
  if (value === "") return "";
  if (/^".*"$/.test(value)) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1);
    }
  }
  if (/^'.*'$/.test(value)) return value.slice(1, -1).replace(/''/g, "'");
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null" || value === "~") return null;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => parseScalar(part));
  }
  return value.replace(/\s+#.*$/, "");
}

/**
 * Minimal YAML reader for article frontmatter: nested maps (2-space indent),
 * block lists of scalars or maps, inline arrays and quoted scalars. That covers
 * every shape used in src/content/writing without adding a YAML dependency.
 */
export function parseFrontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) return { data: {}, body: source };
  const lines = match[1].split(/\r?\n/);
  const root = {};
  // Each frame: the container that keys at deeper indents write into, plus the
  // (holder, key) that created it so a following "- item" can turn it into a list.
  const stack = [{ indent: -1, container: root }];

  for (const rawLine of lines) {
    if (!rawLine.trim() || rawLine.trim().startsWith("#")) continue;
    const indent = rawLine.length - rawLine.trimStart().length;
    const line = rawLine.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const parent = stack[stack.length - 1];

    if (line.startsWith("- ") || line === "-") {
      if (!parent.holder) continue;
      if (!Array.isArray(parent.holder[parent.key])) parent.holder[parent.key] = [];
      const list = parent.holder[parent.key];
      const item = line.slice(1).trim();
      const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(item);
      if (kv) {
        const obj = { [kv[1]]: parseScalar(kv[2]) };
        list.push(obj);
        stack.push({ indent, container: obj });
      } else {
        list.push(parseScalar(item));
      }
      continue;
    }

    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const [, key, rest] = kv;
    const holder = parent.container;
    if (rest === "") {
      holder[key] = {};
      stack.push({ indent, container: holder[key], holder, key });
    } else {
      holder[key] = parseScalar(rest);
    }
  }

  return { data: root, body: match[2] };
}

// ---------------------------------------------------------------------------
// Text analysis
// ---------------------------------------------------------------------------

const STOPWORDS = new Set(
  (
    "a an and are as at be been but by can could did do does for from had has have how i if in into is it its " +
    "just me more most my no not of on or our out so than that the their them then there these they this those " +
    "to too up us was we were what when where which while who why will with you your about after again all also " +
    "am any because before being both each few further here him his her own same she he should some such only " +
    "over under very once off down during through until above below between yourself itself myself thing things " +
    "really even still get got go going make made much many one two first last way ways like know"
  ).split(" "),
);

export function stem(word) {
  let w = word.toLowerCase();
  if (w.length > 5 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  return w;
}

export function tokenize(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đ]/g, "d")
    .replace(/<[^>]+>/g, " ")
    .replace(/[`*_>#[\]()!]/g, " ")
    .split(/[^a-z0-9$]+/)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token))
    .map(stem);
}

/** Strip Markdown syntax so code, links and images don't pollute keyword scores. */
export function plainText(markdown) {
  return String(markdown ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ");
}

// ---------------------------------------------------------------------------
// Concept map: abstract article themes -> photographic subjects
// ---------------------------------------------------------------------------

/**
 * Each concept translates an abstract theme into concrete, art-directed
 * photographic subjects (minimal, cinematic, natural light, negative space).
 * Triggers are matched against stemmed tokens.
 */
export const CONCEPTS = [
  {
    id: "growth",
    triggers: ["growth", "grow", "marketing", "marketer", "scale", "scal", "funnel", "gmv", "ad", "ads", "campaign", "revenue", "performance", "brand", "acquisition", "conversion"],
    queries: ["geometric architecture minimal", "spiral staircase from above", "concrete architecture shadows"],
  },
  {
    id: "analytics",
    triggers: ["data", "dashboard", "analytic", "metric", "measure", "research", "number", "spreadsheet", "question", "report", "insight", "experiment", "test"],
    queries: ["minimal desk notebook natural light", "open notebook on wooden table", "quiet library reading room"],
  },
  {
    id: "technology",
    triggers: ["ai", "automation", "automat", "technology", "software", "code", "tool", "system", "digital", "internet", "algorithm", "machine"],
    queries: ["modern glass architecture abstract", "abstract light lines architecture", "minimal modern building facade"],
  },
  {
    id: "money",
    triggers: ["money", "invest", "investor", "market", "buy", "buying", "compound", "wealth", "saving", "income", "stock", "$100k", "100k", "financial", "finance", "portfolio", "price"],
    queries: ["long staircase minimal architecture", "city skyline at dawn mist", "quiet harbor morning light"],
  },
  {
    id: "work",
    triggers: ["work", "job", "busywork", "career", "leverage", "hour", "productivity", "smarter", "harder", "outcome", "employee", "boss", "meeting", "deadline", "effort", "output"],
    queries: ["empty corridor natural light", "minimal workspace window light", "architecture symmetry shadows"],
  },
  {
    id: "reflection",
    triggers: ["self", "believe", "belief", "regret", "youth", "life", "trust", "confidence", "doubt", "fear", "twenties", "young", "chance", "mistake", "validation", "identity", "version"],
    queries: ["solitary figure in vast landscape", "cinematic street at dusk", "lone person on mountain ridge"],
  },
  {
    id: "resilience",
    triggers: ["phoenix", "rebuild", "setback", "rise", "rising", "stronger", "survive", "fire", "ash", "failure", "outgrow", "bitterness", "recover"],
    queries: ["sunrise over mountains mist", "light breaking through clouds", "lone tree on hill at dawn"],
  },
  {
    id: "hope",
    triggers: ["alive", "depression", "anxiety", "heavy", "morning", "hope", "dark", "season", "darkness", "mental", "health", "heal", "healing"],
    queries: ["soft morning light through window", "quiet sunrise over calm sea", "foggy morning field"],
  },
  {
    id: "performative",
    triggers: ["fake", "pretend", "impostor", "imposter", "room", "stage", "act", "acting", "role", "mask", "competence", "ambition"],
    queries: ["empty theater stage spotlight", "dramatic light empty hall", "silhouette in doorway light"],
  },
  {
    id: "creation",
    triggers: ["curiosity", "curious", "create", "creation", "creative", "build", "figure", "design", "learn", "learning", "study", "craft", "idea", "story"],
    queries: ["sketchbook on desk natural light", "artist studio window light", "hands sketching minimal"],
  },
  {
    id: "travel",
    triggers: ["travel", "trip", "journey", "mountain", "valley", "island", "beach", "road", "fog", "mist", "terrace", "terraced", "village", "coast", "sea", "explore", "destination", "hike", "trek"],
    queries: ["mountain valley fog", "winding mountain road aerial", "misty landscape cinematic"],
  },
  {
    id: "photography",
    triggers: ["photo", "photograph", "photography", "camera", "lens", "film", "shoot", "shutter", "exposure", "light"],
    queries: ["vintage film camera natural light", "photographer silhouette landscape", "camera on table window light"],
  },
];

const FIELD_WEIGHTS = { title: 6, tags: 4, description: 3, category: 2, body: 1 };

function countMatches(tokens, triggerSet) {
  const counts = new Map();
  for (const token of tokens) {
    if (triggerSet.has(token)) counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

/**
 * Score every concept against the article. Body hits are log-damped so a long
 * essay that repeats one word can't drown out its title and description.
 */
export function scoreConcepts(article) {
  const fields = {
    title: tokenize(article.title),
    tags: tokenize((article.tags ?? []).join(" ")),
    description: tokenize(article.description),
    category: tokenize(article.category),
    body: tokenize(plainText(article.body)),
  };

  return CONCEPTS.map((concept) => {
    const triggerSet = new Set(concept.triggers.map(stem));
    let score = 0;
    const hits = new Set();
    for (const [field, tokens] of Object.entries(fields)) {
      for (const [token, count] of countMatches(tokens, triggerSet)) {
        hits.add(token);
        score += FIELD_WEIGHTS[field] * (field === "body" ? Math.log2(1 + count) : count);
      }
    }
    return { id: concept.id, score: Math.round(score * 100) / 100, hits: [...hits] };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

/**
 * Find destinations the article names (from the Photos collection: slugs,
 * names and alternate names). Returns them most-mentioned first.
 */
export function detectDestinations(article, destinations = []) {
  const haystack = ` ${tokenize(`${article.title} ${article.description} ${(article.tags ?? []).join(" ")} ${plainText(article.body)}`).join(" ")} `;
  const titleHay = ` ${tokenize(`${article.title} ${(article.tags ?? []).join(" ")}`).join(" ")} `;
  const found = [];
  for (const destination of destinations) {
    let best = 0;
    for (const name of destination.names) {
      const needle = ` ${tokenize(name).join(" ")} `;
      if (needle.trim().length < 3) continue;
      const count = haystack.split(needle).length - 1;
      const inTitle = titleHay.includes(needle) ? 5 : 0;
      best = Math.max(best, count + inTitle);
    }
    if (best > 0) found.push({ ...destination, score: best });
  }
  return found.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));
}

export const DEFAULT_QUERIES = ["minimal architecture negative space", "cinematic landscape mist"];

/**
 * Turn an article into 1-4 English Pexels search queries.
 * Order: manual query -> manual keywords -> destination -> top concepts.
 */
export function buildSearchQueries(article, { destinations = [], maxQueries = 4 } = {}) {
  const queries = [];
  const push = (query) => {
    const clean = String(query ?? "").trim().replace(/\s+/g, " ");
    if (clean && !queries.includes(clean)) queries.push(clean);
  };

  const override = article.thumbnail ?? {};
  if (override.query) push(override.query);
  for (const keyword of override.keywords ?? []) push(keyword);
  if (queries.length > 0) return { queries: queries.slice(0, maxQueries), concepts: [], destinations: [] };

  const concepts = scoreConcepts(article);
  const places = detectDestinations(article, destinations);

  // A named destination that is central to the article (in title or mentioned often) wins.
  const leadPlace = places.find((place) => place.score >= 2);
  if (leadPlace) {
    push(`${leadPlace.label} landscape`);
    push(`${leadPlace.country ?? leadPlace.label} ${leadPlace.terrain ?? "landscape"} mist`);
  }

  const top = concepts.length > 0 ? concepts[0].score : 0;
  const chosen = concepts.filter((concept) => concept.score >= top * 0.4).slice(0, 3);
  // First query of every chosen concept, then second queries, to diversify candidates.
  for (let round = 0; round < 2; round += 1) {
    for (const { id } of chosen) {
      const concept = CONCEPTS.find((c) => c.id === id);
      if (concept?.queries[round]) push(concept.queries[round]);
    }
  }
  for (const fallback of DEFAULT_QUERIES) {
    if (queries.length >= 2) break;
    push(fallback);
  }

  return {
    queries: queries.slice(0, maxQueries),
    concepts: chosen,
    destinations: places.slice(0, 3).map((place) => place.label),
  };
}

// ---------------------------------------------------------------------------
// Candidate ranking (art direction)
// ---------------------------------------------------------------------------

const POSITIVE_TERMS = [
  "minimal", "minimalist", "architecture", "architectural", "geometric", "geometry", "shadow", "light", "mist", "misty",
  "fog", "foggy", "silhouette", "empty", "quiet", "solitary", "alone", "lone", "calm", "film", "analog", "symmetry",
  "symmetrical", "corridor", "staircase", "stair", "concrete", "landscape", "dusk", "dawn", "sunrise", "sunset",
  "window", "mountain", "valley", "horizon", "cinematic", "moody", "monochrome", "black and white", "neutral",
].map(stem);

const NEGATIVE_TERMS = [
  "meeting", "business", "businessman", "businesswoman", "team", "teamwork", "colleague", "coworker", "handshake",
  "presentation", "smiling", "smile", "group", "office worker", "people working", "laptop", "sale", "discount",
  "banner", "text", "sign", "logo", "poster", "quote", "neon", "colorful", "party", "selfie", "cash", "dollar",
  "bill", "money", "coin", "infographic", "chart", "graph", "screen", "screenshot", "mockup", "flatlay", "flat lay",
  "toy", "cartoon", "illustration", "3d", "render", "rendering", "clipart", "emoji", "advertisement",
].map((term) => term.split(" ").map(stem).join(" "));

export function hexToHsl(hex) {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex ?? ""));
  if (!match) return null;
  const n = parseInt(match[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { s, l };
}

function phraseHits(tokens, phrases) {
  const joined = ` ${tokens.join(" ")} `;
  return phrases.filter((phrase) => joined.includes(` ${phrase} `));
}

/**
 * Rank Pexels photos for an article. Each candidate is
 * { photo, query, queryIndex, rank }. Photos used by other articles
 * (`excludeIds`) are dropped entirely to keep thumbnails unique.
 */
export function rankCandidates(candidates, {
  queries = [],
  contextTokens = [],
  excludeIds = new Set(),
  usedPhotographers = new Set(),
  targetRatio = 16 / 9,
} = {}) {
  const queryTokens = new Set(queries.flatMap((q) => tokenize(q)));
  const context = new Set(contextTokens);
  const byId = new Map();

  for (const candidate of candidates) {
    const { photo } = candidate;
    if (!photo || excludeIds.has(photo.id)) continue;
    const altTokens = tokenize(photo.alt);
    const reasons = [];
    let score = 0;

    // Relevance: alt text vs. the query and the article's own vocabulary.
    const queryOverlap = altTokens.filter((t) => queryTokens.has(t)).length;
    const contextOverlap = Math.min(4, altTokens.filter((t) => context.has(t)).length);
    score += queryOverlap * 3 + contextOverlap * 1.5;
    if (queryOverlap) reasons.push(`alt~query ${queryOverlap}`);

    // Search position: Pexels' own relevance, earlier queries weigh more.
    const totalQueries = Math.max(1, queries.length);
    score += Math.max(0, 15 - (candidate.rank ?? 0)) * 0.2;
    score += 2 * (1 - (candidate.queryIndex ?? 0) / totalQueries);

    // Geometry: landscape, close to the layout ratio, enough pixels.
    const width = photo.width ?? 0;
    const height = photo.height ?? 1;
    const ratio = width / height;
    // Landscape is a hard requirement: a portrait crop to 16:9 loses the composition.
    if (ratio < 1.2) continue;
    score += 3 - Math.min(3, Math.abs(ratio - targetRatio) * 4);
    if (width >= 3000) score += 2;
    else if (width < 1600) {
      score -= 5;
      reasons.push("low resolution");
    }

    // Art direction: muted, not extreme exposure.
    const hsl = hexToHsl(photo.avg_color);
    if (hsl) {
      if (hsl.s > 0.6) {
        score -= 3;
        reasons.push("saturated");
      } else if (hsl.s < 0.35) score += 2;
      if (hsl.l < 0.08 || hsl.l > 0.92) score -= 2;
    }

    const positives = phraseHits(altTokens, POSITIVE_TERMS);
    score += Math.min(6, positives.length * 1.5);
    const negatives = phraseHits(altTokens, NEGATIVE_TERMS);
    if (negatives.length) {
      score -= negatives.length * 4;
      reasons.push(`avoid: ${negatives.join(", ")}`);
    }
    if (!photo.alt) score -= 1;
    if (usedPhotographers.has(photo.photographer_id)) score -= 1;

    const rounded = Math.round(score * 100) / 100;
    const existing = byId.get(photo.id);
    // The same photo can come back from several queries: keep its best showing, plus a small bonus.
    if (!existing || rounded > existing.score) {
      byId.set(photo.id, { ...candidate, score: existing ? rounded + 0.5 : rounded, reasons });
    } else {
      existing.score = Math.round((existing.score + 0.5) * 100) / 100;
    }
  }

  return [...byId.values()].sort((a, b) => b.score - a.score || a.photo.id - b.photo.id);
}

// ---------------------------------------------------------------------------
// Misc helpers
// ---------------------------------------------------------------------------

export const THUMBNAIL_WIDTHS = [480, 768, 1200, 2560];
export const THUMBNAIL_RATIO = 16 / 9;

export function variantFileName(slug, photoId, width) {
  return `${slug}-${photoId}-${width}.webp`;
}

/** Alt text: Pexels' own description when present, otherwise a descriptive fallback. */
export function buildAltText(photo, article) {
  const alt = String(photo.alt ?? "").trim().replace(/\s+/g, " ");
  if (alt.length >= 8) return alt.charAt(0).toUpperCase() + alt.slice(1);
  return `Editorial photograph illustrating "${article.title}"`;
}

/** Decide what the sync should do with one article. */
export function classifyArticle(article, entry, { filesExist = true, force = false, refresh = false } = {}) {
  const override = article.thumbnail ?? {};
  if (article.draft) return { action: "skip", reason: "draft" };
  if (article.coverImage) return { action: "skip", reason: "manual coverImage" };
  if (override.disabled) return { action: "skip", reason: "thumbnail.disabled" };
  const locked = Boolean(override.locked || entry?.locked);
  if (entry && locked && filesExist) return { action: "skip", reason: "locked" };
  if (entry && override.pexelsId && entry.pexelsId !== override.pexelsId) {
    return { action: "generate", reason: "manual pexelsId changed" };
  }
  if (entry && !filesExist) return { action: "generate", reason: "assets missing" };
  if (entry && refresh && !locked) return { action: "generate", reason: force ? "forced refresh" : "refresh" };
  if (entry) return { action: "skip", reason: "has thumbnail" };
  return { action: "generate", reason: "missing thumbnail" };
}
