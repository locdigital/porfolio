import { useRef, useState } from "react";
import type { Color } from "chess.js";
import { Dialog, DialogTitle, DialogDescription, DialogContent } from "@/components/ui/dialog";
import Button from "@/components/ui/button";
import { download, result } from "./game";
import type { Controller } from "./useChessGame";
import s from "./chess.module.css";

function NewGame({ c }: { c: Controller }) {
  const [color, setColor] = useState<Color | "random">("w");
  const replacing = !c.game.outcome && (c.game.moves.length > 0 || c.thinking);
  return (
    <>
      <DialogTitle>New game</DialogTitle>
      <DialogDescription>{replacing ? "Replace the current game? Its moves will be lost." : "You have unlimited time to play."}</DialogDescription>
      <fieldset>
        <legend>Play as</legend>
        <div className={s.colors}>
          {(["w", "b", "random"] as const).map(side => (
            <button key={side} aria-pressed={side === color} onClick={() => setColor(side)}>
              {side !== "random" && <span className={s.side} data-color={side} />}
              {side === "w" ? "White" : side === "b" ? "Black" : "Random"}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={s.buttons}>
        <Button variant="outline" onClick={() => c.setModal(null)}>Cancel</Button>
        <Button onClick={() => c.start(color === "random" ? (Math.random() < 0.5 ? "w" : "b") : color)}>Start game</Button>
      </div>
    </>
  );
}

function Result({ c }: { c: Controller }) {
  const { game } = c;
  if (!game.outcome) return null;
  const won = game.outcome.winner === game.player;
  const draw = game.outcome.winner === null;
  const seconds = Math.max(0, Math.floor(((game.endedAt ?? 0) - game.startedAt) / 1000));
  return (
    <>
      <DialogTitle>{draw ? "It’s a draw." : won ? "You won." : "Stockfish wins."}</DialogTitle>
      <DialogDescription>{draw ? "A game of equal minds." : won ? "Well played, Loc." : "Another game?"}</DialogDescription>
      <dl className={s.data}>
        <div><dt>Result</dt><dd>{draw ? "½–½" : result(game).replace("-", "–")}</dd></div>
        <div><dt>Reason</dt><dd>{game.outcome.reason}</dd></div>
        <div><dt>Total moves</dt><dd>{Math.ceil(game.moves.length / 2)}</dd></div>
        <div><dt>Duration</dt><dd>{Math.floor(seconds / 60)}m {seconds % 60}s</dd></div>
      </dl>
      <Button onClick={() => c.start(game.player)}>Play again</Button>
      <div className={s.buttons}>
        <Button variant="outline" onClick={() => c.setModal(null)}>Close</Button>
        <Button variant="outline" onClick={() => download(game)}>Download PGN</Button>
      </div>
    </>
  );
}

export default function GameDialogs({ controller: c }: { controller: Controller }) {
  const origin = useRef<HTMLElement | null>(null);
  const reset = c.modal === "reset";
  return (
    <Dialog open={!!c.modal} onOpenChange={open => { if (!open) c.setModal(null); }}>
      <DialogContent className={s.dialog} overlayClassName={s.overlay}
        onOpenAutoFocus={() => { origin.current = document.activeElement as HTMLElement; }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          if (origin.current?.isConnected && origin.current !== document.body && !origin.current.matches(":disabled")) {
            origin.current.focus({ preventScroll: true });
          } else document.querySelector<HTMLButtonElement>('[data-square][tabindex="0"]')?.focus({ preventScroll: true });
        }}>
        {c.modal === "new" ? <NewGame c={c} /> : c.modal === "result" ? <Result c={c} /> : c.modal && (
          <>
            <DialogTitle>{reset ? "Reset personal stats?" : "Resign this game?"}</DialogTitle>
            <DialogDescription>
              {reset ? "This clears all results and streaks on this device." : "This game will count as a loss."}
            </DialogDescription>
            <div className={s.buttons}>
              <Button variant="outline" onClick={() => c.setModal(null)}>Cancel</Button>
              <Button variant="destructive" onClick={reset ? c.reset : c.resign}>{reset ? "Reset" : "Resign"}</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
