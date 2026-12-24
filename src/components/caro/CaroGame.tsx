"use client";

import { useEffect, useMemo, useState } from "react";
import { Cpu, Users, RotateCcw } from "@/components/icons/f7";
import Button from "@/components/ui/button";
import { chooseMove, emptyBoard, size, winningLine } from "./game";
import s from "./caro.module.css";

export default function CaroGame() {
  const [solo, setSolo] = useState(true);
  const [moves, setMoves] = useState<number[]>([]);
  const board = useMemo(() => {
    const board = emptyBoard();
    moves.forEach((cell, n) => { board[cell] = n % 2 ? "O" : "X"; });
    return board;
  }, [moves]);
  const turn = moves.length % 2 ? "O" : "X";
  const line = winningLine(board);
  const finished = !!line || moves.length === board.length;
  const thinking = !finished && solo && turn === "O";
  const winner = line && board[line[0]];
  const status = winner ? (solo ? (winner === "X" ? "You win!" : "Computer wins") : winner + " wins!")
    : finished ? "Draw" : thinking ? "Computer is thinking…" : solo ? "Your move" : turn + " to move";

  useEffect(() => {
    if (!thinking) return;
    const timer = window.setTimeout(() => {
      setMoves([...moves, chooseMove(board)]);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [thinking, moves, board]);

  function reset(nextSolo: boolean) {
    setSolo(nextSolo);
    setMoves([]);
  }

  return (
    <div className={s.root}>
      <header className="page-header">
        <h1 className="page-title">Caro</h1>
        <p className="page-lead">Connect five in a row, column or diagonal to win.</p>
      </header>
      <div className={s.layout}>
        <div className={s.board} role="group" aria-label="Caro board"
          style={{ gridTemplateColumns: "repeat(" + size + ", 1fr)" }}>
          {board.map((mark, i) => (
            <button key={i} className={s.cell} data-mark={mark}
              data-win={line?.includes(i) || undefined} data-last={moves.at(-1) === i || undefined}
              aria-label={String.fromCharCode(65 + i % size) + (1 + Math.floor(i / size)) + ", " + (mark ?? "empty")}
              disabled={!!mark || finished || thinking}
              onClick={() => setMoves([...moves, i])}>
              {mark && <span aria-hidden="true" />}
            </button>
          ))}
        </div>
        <aside className={s.panel}>
          <div className={s.status} role="status"><strong>{status}</strong><small>{moves.length} {moves.length === 1 ? "move" : "moves"}</small></div>
          <div className={s.players}>
            <span data-active={!finished && turn === "X"}><b>X</b>{solo ? "You" : "Player 1"}</span>
            <span data-active={!finished && turn === "O"}><b>O</b>{solo ? "Computer" : "Player 2"}</span>
          </div>
          <div className={s.modes} role="group" aria-label="Start a game">
            <button aria-pressed={solo} onClick={() => !solo && reset(true)}><Cpu size={16}/>Vs CPU</button>
            <button aria-pressed={!solo} onClick={() => solo && reset(false)}><Users size={16}/>2 players</button>
          </div>
          <Button className={s.reset} onClick={() => reset(solo)}><RotateCcw size={15}/>{finished ? "Play again" : "New game"}</Button>
        </aside>
      </div>
    </div>
  );
}
