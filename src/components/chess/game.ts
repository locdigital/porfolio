import { Chess, DEFAULT_POSITION, type Color, type Move } from "chess.js";
import { z } from "zod";

export const STORAGE_KEY = "loc.digital:chess:v1";
export const ENGINE = { level: "Impossible", time: 1 } as const;

// Retain the original level names for completed games and historical stats.
const savedLevel = z.enum(["Casual", "Intermediate", "Advanced", "Master", "Impossible"]);
export const themes = {
  Sage: ["#EEEED2", "#769656"],
  Walnut: ["#F0D9B5", "#B58863"],
  Slate: ["#DEE3E6", "#8CA2AD"],
  Graphite: ["#E5E5E5", "#929292"],
  Midnight: ["#A8B4C4", "#485B73"],
};
export type Theme = keyof typeof themes;
export const opposite = (side: Color): Color => side === "w" ? "b" : "w";
export const movePattern = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

const count = z.int().nonnegative();
const timestamp = count.max(8_640_000_000_000_000);
const recordSchema = z.object({ wins: count, losses: count, draws: count });
const statsSchema = recordSchema.extend({
  streak: count, best: count, losing: count,
  byLevel: z.partialRecord(savedLevel, recordSchema),
});
type Stats = z.infer<typeof statsSchema>;

export function emptyStats(): Stats {
  return { wins: 0, losses: 0, draws: 0, streak: 0, best: 0, losing: 0, byLevel: {} };
}

const saveSchema = z.object({
  version: z.literal(1),
  start: z.literal(DEFAULT_POSITION),
  fen: z.string(),
  moves: z.array(z.string().regex(movePattern)).max(18000),
  player: z.enum(["w", "b"]),
  theme: z.enum(Object.keys(themes) as Theme[]),
  level: savedLevel,
  time: z.literal([ENGINE.time, 300, 700, 1000, 1500, 2000, 3000, 5000, 10000, 15000, 30000]),
  sound: z.boolean(),
  autoQueen: z.boolean(),
  startedAt: timestamp,
  updatedAt: timestamp,
  endedAt: timestamp.nullable(),
  status: z.enum(["playing", "finished", "resigned"]),
  stats: statsSchema,
});

export type Outcome = { winner: Color | null; reason: string };
export type Game = Omit<z.infer<typeof saveSchema>, "moves"> & {
  chess: Chess;
  moves: Move[];
  outcome: Outcome | null;
};

export function newGame(now: number, player: Color = "w", prior?: Game): Game {
  return {
    version: 1, start: DEFAULT_POSITION, fen: DEFAULT_POSITION, moves: [],
    player, ...ENGINE,
    theme: prior?.theme ?? "Sage", sound: prior?.sound ?? true, autoQueen: prior?.autoQueen ?? false,
    startedAt: now, updatedAt: now, endedAt: null, status: "playing", stats: prior?.stats ?? emptyStats(),
    chess: new Chess(), outcome: null,
  };
}

// Casual convention: automatically claim both claimable draws at the first opportunity.
export function adjudicate(chess: Chess): Outcome | null {
  if (chess.isCheckmate()) return { winner: opposite(chess.turn()), reason: "Checkmate" };
  if (chess.isStalemate()) return { winner: null, reason: "Stalemate" };
  if (chess.isInsufficientMaterial()) return { winner: null, reason: "Insufficient material" };
  if (chess.isThreefoldRepetition()) return { winner: null, reason: "Threefold repetition" };
  if (chess.isDrawByFiftyMoves()) return { winner: null, reason: "Fifty-move rule" };
  return null;
}

function resignation(player: Color): Outcome {
  return { winner: opposite(player), reason: "Resignation" };
}

function finish(game: Game, outcome: Outcome, now: number): Game {
  const key = !outcome.winner ? "draws" : outcome.winner === game.player ? "wins" : "losses";
  const { stats, level } = game;
  const row = stats.byLevel[level] ?? { wins: 0, losses: 0, draws: 0 };
  const streak = key === "wins" ? stats.streak + 1 : 0;
  return {
    ...game, outcome, endedAt: now, status: outcome.reason === "Resignation" ? "resigned" : "finished",
    stats: {
      ...stats, [key]: stats[key] + 1, streak, best: Math.max(streak, stats.best),
      losing: key === "losses" ? stats.losing + 1 : 0,
      byLevel: { ...stats.byLevel, [level]: { ...row, [key]: row[key] + 1 } },
    },
  };
}

export function resign(game: Game, now: number) {
  return game.outcome ? game : finish(game, resignation(game.player), now);
}

function applyUci(chess: Chess, uci: string) {
  if (!movePattern.test(uci)) throw new Error("Invalid move");
  const move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  if (move.lan !== uci) {
    chess.undo();
    throw new Error("Unexpected promotion");
  }
  return move;
}

// Only event handlers advance this live chess.js instance. The UI
// reads immutable move/FEN snapshots without changing the live game.
export function play(game: Game, uci: string, now: number): Game {
  if (game.outcome) return game;
  const move = applyUci(game.chess, uci);
  const next = { ...game, fen: move.after, moves: [...game.moves, move] };
  const outcome = adjudicate(game.chess);
  return outcome ? finish(next, outcome, now) : next;
}

export function serialize({ chess: _chess, outcome: _outcome, moves, ...data }: Game) {
  return JSON.stringify({ ...data, moves: moves.map(move => move.lan) });
}

export function restore(raw: string): Game {
  const data = saveSchema.parse(JSON.parse(raw));
  const chess = new Chess(data.start);
  let outcome: Outcome | null = null;
  const moves: Move[] = [];
  for (const uci of data.moves) {
    if (outcome) throw new Error("Game already over");
    moves.push(applyUci(chess, uci));
    outcome = adjudicate(chess);
  }
  if (data.status === "resigned" && !outcome) outcome = resignation(data.player);
  if (data.fen !== chess.fen() || !!outcome !== (data.status !== "playing") ||
      (outcome?.reason === "Resignation") !== (data.status === "resigned") ||
      !!outcome !== (data.endedAt !== null) || (data.endedAt !== null && data.endedAt < data.startedAt)) {
    throw new Error("Inconsistent saved game");
  }
  // Resume the existing position at the fixed strength. Preserve finished PGN headers.
  return { ...data, ...(!outcome && ENGINE), moves, chess, outcome };
}

export function result(game: Game) {
  if (!game.outcome) return "*";
  return game.outcome.winner === "w" ? "1-0" : game.outcome.winner === "b" ? "0-1" : "1/2-1/2";
}

export function pgn(game: Game) {
  const chess = new Chess(game.start);
  for (const move of game.moves) applyUci(chess, move.lan);
  const player = "Phuc Loc Nguyen";
  const engine = "Stockfish 19 WASM";
  const headers = {
    Event: "loc.digital Chess", Site: "https://loc.digital/chess",
    Date: new Date(game.startedAt).toISOString().slice(0, 10).replaceAll("-", "."), Round: "-",
    White: game.player === "w" ? player : engine, Black: game.player === "b" ? player : engine,
    Result: result(game), Difficulty: game.level, TimeControl: "-", EngineMoveTime: game.time + "ms",
  };
  for (const [name, value] of Object.entries(headers)) chess.setHeader(name, value);
  return chess.pgn({ maxWidth: 80 });
}

export function download(game: Game) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([pgn(game)], { type: "application/x-chess-pgn" }));
  a.download = "loc-chess-" + new Date(game.startedAt).toISOString().slice(0, 10) + ".pgn";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const notes = [
  "Think three moves ahead.", "Strategy over luck.", "Every move has a cost.",
  "Good strategy takes time.", "No budget. Just strategy.", "Your next move matters.",
  "A/B testing won’t save you here.", "Less scrolling. More thinking.", "Optimize your next move.",
];
export function note(game: Game) {
  if (game.outcome?.winner === game.player && game.level === "Impossible") {
    return "Congratulations. You just outperformed the algorithm.";
  }
  if (game.stats.losing >= 3) return "Maybe it’s time to optimize the strategy.";
  return notes[game.startedAt % notes.length];
}
