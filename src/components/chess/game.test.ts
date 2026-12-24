import { Chess, DEFAULT_POSITION } from "chess.js";
import { describe, expect, it } from "vitest";
import {
  adjudicate, newGame, pgn, play, resign, restore, result, serialize,
} from "./game";
import { configuration } from "./stockfish";

function line(moves: string, game = newGame(1)) {
  for (const uci of moves.split(" ")) game = play(game, uci, 1000);
  return game;
}

describe("chess session", () => {
  it("starts as White on maximum skill with a ten second budget", () => {
    const game = newGame(1);
    expect(game).toMatchObject({ player: "w", level: "Impossible", time: 1, theme: "Sage" });
    expect(game.chess.turn()).toBe("w");
    expect(game.chess.fen()).toBe(DEFAULT_POSITION);
  });

  it("resumes older saves at fixed strength while preserving moves and completed results", () => {
    const prior = line("e2e4");
    const old = { ...JSON.parse(serialize(prior)), orientation: "b", level: "Casual", time: 300 };
    expect(restore(JSON.stringify({ ...old, level: "Impossible", time: 2000 })).time).toBe(1);
    const resumed = restore(JSON.stringify(old));
    expect(resumed).toMatchObject({ level: "Impossible", time: 1, fen: prior.fen });
    expect(resumed).not.toHaveProperty("orientation");
    expect(resumed.moves.map(move => move.lan)).toEqual(["e2e4"]);
    const ended = restore(JSON.stringify({ ...old, status: "resigned", endedAt: 2000 }));
    expect(ended).toMatchObject({ level: "Casual", time: 300 });
    expect(newGame(3000, "b", ended)).toMatchObject({ player: "b", level: "Impossible", time: 1 });
  });

  it("rejects malformed, illegal and extraneous promotion moves without advancing", () => {
    const game = newGame(1);
    for (const move of ["e7e5", "e2e5", "e2e4q", "0000", "e4"]) {
      expect(() => play(game, move, 2)).toThrow();
      expect(game.chess.fen()).toBe(DEFAULT_POSITION);
      expect(game.chess.history()).toHaveLength(0);
    }
  });

  it("handles kingside and queenside castling and round-trips a PGN", () => {
    const game = line("e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 b8c6 f1e2 c8g4 e1g1 e8c8");
    expect(game.moves.slice(-2).map(m => m.san)).toEqual(["O-O", "O-O-O"]);
    const copy = new Chess();
    copy.loadPgn(pgn(game));
    expect(copy.fen()).toBe(game.fen);
    expect(copy.getHeaders()).toMatchObject({ White: "Phuc Loc Nguyen", Result: "*", Difficulty: "Impossible" });
  });

  it("retains en passant across a save", () => {
    const game = restore(serialize(line("e2e4 a7a6 e4e5 d7d5")));
    const capture = play(game, "e5d6", 2000);
    expect(capture.moves.at(-1)?.isEnPassant()).toBe(true);
    expect(capture.chess.get("d5")).toBeUndefined();
    expect(restore(serialize(capture)).fen).toBe(capture.fen);
  });

  it.each(["q", "r", "b", "n"])("validates a promotion to %s", piece => {
    const game = line("a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8" + piece);
    expect(game.chess.get("a8")?.type).toBe(piece);
    expect(restore(serialize(game)).moves.at(-1)?.promotion).toBe(piece);
  });

  it("detects check, then mate, counts the result once and preserves streaks on reload", () => {
    expect(line("e2e4 d7d5 f1b5").chess.isCheck()).toBe(true);
    const game = line("f2f3 e7e5 g2g4 d8h4", newGame(1, "b"));
    expect(game.outcome).toEqual({ reason: "Checkmate", winner: "b" });
    expect(result(game)).toBe("0-1");
    const restored = restore(serialize(game));
    expect(restored.stats).toMatchObject({ wins: 1, best: 1, streak: 1, byLevel: { Impossible: { wins: 1 } } });
    expect(resign(restored, 2000)).toBe(restored);
    const next = resign(newGame(3000, "w", restored), 4000);
    expect(restore(serialize(next)).stats).toMatchObject({ wins: 1, losses: 1, streak: 0, best: 1 });
  });

  it("reconstructs repetition history, automatically claims the draw and rejects subsequent moves", () => {
    const repeated = "g1f3 g8f6 f3g1 f6g8";
    const game = line(repeated, restore(serialize(line(repeated))));
    expect(game.outcome?.reason).toBe("Threefold repetition");
    expect(game.stats.draws).toBe(1);
    expect(result(game)).toBe("1/2-1/2");
    expect(restore(serialize(game)).stats.draws).toBe(1);
    expect(play(game, "e2e4", 3000)).toBe(game);
  });

  it.each([
    ["7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", "Stalemate"],
    ["7k/8/6K1/8/8/8/8/8 w - - 0 1", "Insufficient material"],
    ["7k/8/6K1/8/8/8/8/4R3 w - - 100 51", "Fifty-move rule"],
  ])("adjudicates %s", (fen, reason) => {
    expect(adjudicate(new Chess(fen))).toEqual({ winner: null, reason });
  });

  it("rejects corrupted or incompatible saves", () => {
    const data = JSON.parse(serialize(line("e2e4")));
    for (const fields of [{ moves: ["e2e5"] }, { fen: DEFAULT_POSITION }, { version: 2 }, { status: "finished" },
      { theme: "unknown" }, { level: "unknown" }, { time: -1 }, { stats: {} }]) {
      expect(() => restore(JSON.stringify({ ...data, ...fields }))).toThrow();
    }
  });
});

describe("Stockfish UCI option negotiation", () => {
  const options = [
    "option name Hash type spin default 16 min 1 max 33554432",
    "option name MultiPV type spin default 1 min 1 max 256",
    "option name Skill Level type spin default 20 min 0 max 20",
    "option name UCI_LimitStrength type check default false",
  ];
  it("checks ranges and requires all strength options", () => {
    expect(configuration(options, 128)).toEqual([
      "setoption name Hash value 128", "setoption name UCI_LimitStrength value false",
      "setoption name MultiPV value 1", "setoption name Skill Level value 20",
    ]);
    expect(() => configuration(options.slice(0, -1), 64)).toThrow();
    expect(() => configuration(options.map(o => o.replace("max 20", "max 19")), 128)).toThrow();
  });
});
