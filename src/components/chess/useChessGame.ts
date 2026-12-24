import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Chess, type Color } from "chess.js";
import {
  STORAGE_KEY, emptyStats, newGame, play, resign, restore, serialize,
  type Game,
} from "./game";
import { Stockfish, type EngineState } from "./stockfish";
import { useChessSound } from "./useChessSound";

export type Modal = "new" | "resign" | "reset" | "result" | null;

export function useChessGame() {
  const [game, setGame] = useState(() => newGame(0));
  const [loaded, setLoaded] = useState(false);
  const [storageWarning, setStorageWarning] = useState("");
  const [modal, setModal] = useState<Modal>(null);
  const [engine, setEngine] = useState<EngineState>({ status: "loading", lite: false });
  const driver = useRef<Stockfish | null>(null);
  const sound = useChessSound(game.sound);
  const { moves, fen, player, startedAt, outcome } = game;
  const position = useMemo(() => new Chess(fen), [fen]);
  const myTurn = game.chess.turn() === player;
  const thinking = !outcome && !myTurn;
  const playable = loaded && engine.status !== "error" && !outcome && myTurn;

  useEffect(() => {
    let initial = newGame(Date.now());
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) initial = restore(raw);
    } catch {
      setStorageWarning("Saved game unavailable. Starting a fresh board.");
    }
    setGame(initial);
    setLoaded(true);
    const client = new Stockfish(setEngine);
    driver.current = client;
    // Strict Mode's probe mount should never start a second download.
    const timer = setTimeout(() => client.start(), 0);
    return () => {
      clearTimeout(timer);
      client.dispose();
      driver.current = null;
    };
  }, []);

  function commit(next: Game) {
    const snapshot = { ...next, updatedAt: Date.now() };
    setGame(snapshot);
    try {
      localStorage.setItem(STORAGE_KEY, serialize(snapshot));
      setStorageWarning("");
    } catch {
      setStorageWarning("Storage unavailable. This game won’t be saved.");
    }
  }

  function finishTurn(next: Game) {
    commit(next);
    if (next.outcome) setModal("result");
    sound(next);
  }

  const answer = useEffectEvent((uci: string) => {
    if (thinking) {
      let next: Game;
      try {
        next = play(game, uci, Date.now());
      } catch {
        return false;
      }
      finishTurn(next);
      if (document.hidden) {
        const title = next.chess.isCheck() && !next.outcome ? "Your king needs you." : "Stockfish has moved.";
        document.dispatchEvent(new CustomEvent("app:away-title", { detail: title }));
      }
    }
    return true;
  });

  useLayoutEffect(() => {
    if (!loaded || !thinking) return;
    return driver.current?.search({
      gameId: startedAt,
      position: "position startpos" + (moves.length ? " moves " + moves.map(m => m.lan).join(" ") : ""),
      answer: move => answer(move),
    });
  }, [loaded, thinking, startedAt, moves]);


  function start(color: Color) {
    setModal(null);
    finishTurn(newGame(Date.now(), color, game));
  }

  function update(settings: Partial<Pick<Game, "theme" | "sound" | "autoQueen">>) {
    commit({ ...game, ...settings });
  }

  const awayTitle = outcome || thinking ? "Chess — Phuc Loc Nguyen" :
    game.chess.isCheck() ? "Your king needs you." : "Your move. ♟";

  return {
    game, loaded, storageWarning, position, engine, modal, setModal, update,
    thinking, playable, awayTitle, start,
    retry: () => driver.current?.start(),
    move: (uci: string) => {
      if (!playable) return;
      finishTurn(play(game, uci, Date.now()));
    },
    resign: () => { if (!outcome) finishTurn(resign(game, Date.now())); },
    reset: () => {
      commit({ ...game, stats: emptyStats() });
      setModal(null);
    },
  };
}

export type Controller = ReturnType<typeof useChessGame>;
