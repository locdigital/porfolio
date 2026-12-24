"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CheckCircle2, Flag, Minimize,
  Plus,
} from "@/components/icons/f7";
import Button from "@/components/ui/button";
import { note } from "./game";
import { useChessGame, type Controller } from "./useChessGame";
import ChessBoard from "./ChessBoard";
import PlayerBar from "./PlayerBar";
import MoveHistory from "./MoveHistory";
import GameDialogs from "./GameDialogs";
import { PersonalStats, Tool } from "./Settings";
import s from "./chess.module.css";

function Status({ controller: c }: { controller: Controller }) {
  const { game, position, engine, thinking } = c;
  const last = game.moves.at(-1);
  const done = game.outcome;
  const busy = engine.status === "ready" && thinking;
  const status = done ? (!done.winner ? "Draw" : done.winner === game.player ? "You win" : "Stockfish wins")
    : engine.status === "error" ? "Engine unavailable"
    : thinking ? (busy ? "Stockfish is thinking" : "Game paused")
    : "Your move";
  return (
    <div className={s.status} role="status" aria-live="polite" aria-atomic="true">
      <div>
        <strong>{status}</strong>
        {busy && <span className={s.dots}><i>.</i><i>.</i><i>.</i></span>}
        {done ? <span className={s.meta}> · {done.reason}</span>
          : position.isCheck() && <span className={s.check}>Check</span>}
        <span className="sr-only">{last && " Last move " + last.san}</span>
      </div>
      {engine.status === "error" ? <button className={s.link} onClick={c.retry}>Retry</button>
        : !done && !busy && <div className={s.engine}>{engine.status === "loading" ? "Preparing Stockfish…" :
          <><CheckCircle2 size={14} /> Engine ready{engine.lite && " · Lite"}</>}</div>}
    </div>
  );
}

function useFocusMode() {
  const [focus, setFocus] = useState(false);
  const ownsFullscreen = useRef(false);
  useEffect(() => {
    function onChange() {
      if (ownsFullscreen.current && !document.fullscreenElement) {
        ownsFullscreen.current = false;
        setFocus(false);
      }
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (ownsFullscreen.current && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, []);
  function toggle() {
    if (focus) {
      if (ownsFullscreen.current && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      ownsFullscreen.current = false;
    } else if (document.fullscreenEnabled && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      ownsFullscreen.current = true;
      void document.documentElement.requestFullscreen().catch(() => { ownsFullscreen.current = false; });
    }
    setFocus(!focus);
  }
  return { focus, toggle };
}

export default function ChessGame() {
  const c = useChessGame();
  const { game, engine } = c;
  const { focus, toggle } = useFocusMode();
  const moves = game.moves;
  const root = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (!focus && restoreFocus.current) {
      root.current?.querySelector<HTMLButtonElement>("h1")?.focus({ preventScroll: true });
    }
    restoreFocus.current = focus;
  }, [focus]);
  const sound = () => c.update({ sound: !game.sound });
  const start = () => c.setModal("new");

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (!c.loaded || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing ||
          c.modal || !root.current?.getClientRects().length ||
          document.querySelector('[role="dialog"][data-state="open"]:not([data-chess-focus]), [data-radix-popper-content-wrapper], #dash-sidebar.is-open')) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input,textarea,select,[cmdk-root]") ||
        (target !== document.body && target.id !== "main-content" && !root.current.contains(target) && !target.closest("[data-chess-focus]")))) return;
      const actions: Record<string, () => void> = {
        f: toggle, m: sound, n: start,
      };
      const action = actions[event.key.toLowerCase()];
      if (action && !event.repeat) {
        event.preventDefault();
        action();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  const content = (
    <div ref={root} className={s.root} data-away-title={c.awayTitle}>
      <header className={s.header + " page-header"}>
        {!focus && <div>
          <h1 tabIndex={-1} className="page-title">Chess</h1>
          <p className="page-lead">A little break from the digital world.</p>
        </div>}
        {focus && <div className={s.tools}>
          <Tool label="Exit focus mode" onClick={toggle}><Minimize /> Exit focus</Tool>
        </div>}
      </header>
      <div className={s.layout}>
        <div className={s.play}>
          <PlayerBar game={game} position={c.position} moves={moves} />
          <ChessBoard controller={c} moves={moves} />
          <PlayerBar game={game} position={c.position} moves={moves} human />
        </div>
        <aside className={s.panel} aria-label="Chess controls">
          <Status controller={c} />
          {c.storageWarning && <div className={s.warning} role="alert">{c.storageWarning}</div>}
          {!focus && <MoveHistory controller={c} />}
          <div className={s.controls}>
            <Button className={s.newGame} onClick={start} disabled={!c.loaded}><Plus size={16} /> New game</Button>
            <div className={s.actions}>
              <button disabled={!!game.outcome} onClick={() => c.setModal("resign")}><Flag />Resign</button>
            </div>
          </div>
          {!focus && <>
            <PersonalStats controller={c} />
            <p className={s.note}>{note(game)}</p>
          </>}
          {engine.status === "error" && !game.outcome && <p className={s.warning}>Game paused. Check your connection and retry.</p>}
        </aside>
      </div>
      <GameDialogs controller={c} />
    </div>
  );

  if (!focus) return content;
  return (
    <Dialog.Root open onOpenChange={open => { if (!open) toggle(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className={s.focus}>
          <Dialog.Content data-chess-focus="" aria-describedby={undefined} className={s.focusInner}>
            <Dialog.Title className="sr-only">Chess focus mode</Dialog.Title>
            {content}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
