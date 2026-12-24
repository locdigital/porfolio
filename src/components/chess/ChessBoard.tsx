import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { SQUARES, type Move, type Square } from "chess.js";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { gsapReady, prefersReducedMotion } from "@/lib/motion/config";
import { ChessPiece, pieceNames } from "./ChessPiece";
import { themes } from "./game";
import type { Controller } from "./useChessGame";
import styles from "./chess.module.css";

type Drag = {
  from: Square; pointer: number; x: number; y: number;
  moving: boolean; deselect: boolean; node: HTMLElement;
};

// Track identities across promotion and castling so a move
// changes a piece's transform without replacing its SVG.
function identities(moves: Move[]) {
  const ids = new Map(SQUARES.map(s => [s, s]));
  function move(from: Square, to: Square) {
    ids.set(to, ids.get(from)!);
    ids.delete(from);
  }
  for (const m of moves) {
    move(m.from, m.to);
    if (m.isEnPassant()) ids.delete((m.to[0] + m.from[1]) as Square);
    const rank = m.color === "w" ? "1" : "8";
    if (m.isKingsideCastle()) move(`h${rank}`, `f${rank}`);
    if (m.isQueensideCastle()) move(`a${rank}`, `d${rank}`);
  }
  return ids;
}

export default function ChessBoard({ controller: c, moves }: { controller: Controller; moves: Move[] }) {
  const { game, position, playable } = c;
  const [selected, select] = useState<Square | null>(null);
  const [promote, setPromote] = useState<string | null>(null);
  const [cursor, setCursor] = useState<Square>("e2");
  const board = useRef<HTMLDivElement>(null);
  const ghosts = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [hover, setHover] = useState<Square | null>(null);
  const squares = game.player === "w" ? SQUARES : [...SQUARES].reverse();
  const ids = useMemo(() => identities(moves), [moves]);
  const legal = useMemo(() => selected ? position.moves({ square: selected, verbose: true }) : [], [position, selected]);
  const last = moves.at(-1);
  const check = position.isCheck();
  const [light, dark] = themes[game.theme];

  function cancelDrag() {
    const d = drag.current;
    if (d) {
      delete d.node.dataset.dragging;
      d.node.style.removeProperty("--drag-x");
      d.node.style.removeProperty("--drag-y");
    }
    drag.current = null;
    setHover(null);
  }

  useLayoutEffect(() => {
    cancelDrag();
    select(null);
    setPromote(null);
    setCursor(game.player === "w" ? "e2" : "e7");
  }, [position, game.player, game.startedAt, playable]);

  // Hold removed pieces for a brief fade. The board always reflects chess.js.
  const previous = useRef<HTMLElement[]>([]);
  useLayoutEffect(() => {
    const nodes = Array.from(board.current!.querySelectorAll<HTMLElement>("[data-piece]"));
    const layer = ghosts.current!;
    if (gsapReady && !prefersReducedMotion() && last?.captured) {
      for (const node of previous.current) {
        if (nodes.includes(node)) continue;
        const ghost = node.cloneNode(true) as HTMLElement;
        delete ghost.dataset.piece;
        layer.append(ghost);
        gsapReady.to(ghost, { opacity: 0, duration: 0.12, onComplete: () => ghost.remove() });
      }
    }
    previous.current = nodes;
    return () => {
      if (layer.childElementCount) {
        gsapReady?.killTweensOf(Array.from(layer.children));
        layer.replaceChildren();
      }
    };
  }, [ids, last]);

  function activate(square: Square) {
    if (!playable || promote) return;
    if (selected && legal.some(m => m.to === square)) {
      const uci = selected + square;
      if (legal.some(m => m.to === square && m.promotion)) {
        if (!game.autoQueen) return setPromote(uci);
        c.move(uci + "q");
      } else c.move(uci);
      select(null);
    } else {
      select(selected !== square && position.get(square)?.color === game.player ? square : null);
    }
  }

  function begin(event: PointerEvent<HTMLButtonElement>, from: Square) {
    suppressClick.current = false;
    if (!playable || !event.isPrimary || event.button !== 0 || position.get(from)?.color !== game.player) return;
    const node = board.current!.querySelector<HTMLElement>('[data-piece="' + from + '"]')!;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointer: event.pointerId, node, from, x: event.clientX, y: event.clientY,
      moving: false, deselect: selected === from };
    select(from);
  }

  function target(event: PointerEvent) {
    const rect = board.current!.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) * 8 / rect.width);
    const y = Math.floor((event.clientY - rect.top) * 8 / rect.height);
    return x >= 0 && x < 8 && y >= 0 && y < 8 ? squares[y * 8 + x] : null;
  }

  function movePointer(event: PointerEvent) {
    const d = drag.current;
    if (!d || event.pointerId !== d.pointer) return;
    if (!d.moving && Math.hypot(event.clientX - d.x, event.clientY - d.y) < 5) return;
    const rect = board.current!.getBoundingClientRect();
    d.moving = true;
    d.node.dataset.dragging = "";
    d.node.style.setProperty("--drag-x", ((event.clientX - rect.left) * 800 / rect.width - 50) + "%");
    d.node.style.setProperty("--drag-y", ((event.clientY - rect.top) * 800 / rect.height - 50) + "%");
    setHover(target(event));
  }

  function end(event: PointerEvent) {
    const d = drag.current;
    if (!d || event.pointerId !== d.pointer) return;
    const dest = target(event);
    suppressClick.current = true;
    cancelDrag();
    if (d.moving) {
      if (dest && legal.some(m => m.to === dest)) activate(dest);
      else select(null);
    } else if (d.deselect) select(null);
  }

  return (
    <div ref={board} className={styles.board} role="group" aria-label="Chessboard. Use arrow keys to navigate and Enter to select."
      style={{ "--light": light, "--dark": dark } as CSSProperties}
      onPointerMove={movePointer} onPointerUp={end} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
      onContextMenu={event => event.preventDefault()}>
      {squares.map((square, i) => {
        const p = position.get(square);
        const chosen = selected === square;
        const destination = legal.find(m => m.to === square);
        const inCheck = check && p?.type === "k" && p.color === position.turn();
        const moved = last?.from === square || last?.to === square;
        const name = p ? (p.color === "w" ? "White " : "Black ") + pieceNames[p.type] : "empty";
        const label = [square, name, chosen && "selected", inCheck && "check", moved && "last move",
          destination && (destination.captured ? "capture" : "legal destination")].filter(Boolean).join(", ");
        return (
          <button type="button" key={square} data-square={square} aria-label={label} aria-pressed={chosen}
            aria-disabled={!playable} tabIndex={cursor === square ? 0 : -1} onFocus={() => setCursor(square)}
            className={styles.square} data-dark={(i + Math.floor(i / 8)) % 2 === 1 || undefined}
            data-moved={moved || undefined} data-check={inCheck || undefined}
            data-grab={playable && p?.color === game.player || undefined}
            data-target={destination && hover === square || undefined}
            onPointerDown={e => begin(e, square)}
            onClick={e => { if (!suppressClick.current || !e.detail) activate(square); }}
            onKeyDown={e => {
              if (e.key === "Escape" && selected) {
                e.preventDefault();
                select(null);
              }
              const delta = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 } as Record<string, number>)[e.key];
              if (!delta) return;
              e.preventDefault();
              const next = squares[i + delta];
              if (next) board.current?.querySelector<HTMLButtonElement>('[data-square="' + next + '"]')?.focus();
            }}
          >
            {i % 8 === 0 && <span className={styles.rank}>{square[1]}</span>}
            {i >= 56 && <span className={styles.file}>{square[0]}</span>}
            {destination && <span className={destination.captured ? styles.ring : styles.dot} />}
          </button>
        );
      })}
      <div ref={ghosts} aria-hidden="true" />
      {position.board().flat().map(piece => {
        if (!piece) return null;
        const i = squares.indexOf(piece.square);
        return (
          <span key={ids.get(piece.square)} data-piece={piece.square} className={styles.piece}
            style={{ transform: `translate(${i % 8 * 100}%, ${Math.floor(i / 8) * 100}%)` }}>
            <ChessPiece {...piece} />
          </span>
        );
      })}
      <Dialog open={!!promote} onOpenChange={() => setPromote(null)}>
        <DialogContent className={styles.dialog} overlayClassName={styles.overlay} aria-describedby={undefined}
          onCloseAutoFocus={event => { event.preventDefault(); board.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus(); }}>
          <DialogTitle>Promote pawn</DialogTitle>
          <div className={styles.promotion}>
            {(["q", "r", "b", "n"] as const).map(type => (
              <button key={type} aria-label={"Promote to " + pieceNames[type]}
                onClick={() => { if (promote) c.move(promote + type); }}>
                <ChessPiece type={type} color={game.player} />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
