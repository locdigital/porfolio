import { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "@/components/icons/f7";
import type { Controller } from "./useChessGame";
import s from "./chess.module.css";

export default function MoveHistory({ controller: c }: { controller: Controller }) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const moves = c.game.moves;

  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const active = el.querySelector<HTMLElement>('[aria-current="step"]');
    if (!active) el.scrollTop = 0;
    else if (active.offsetTop < el.scrollTop) el.scrollTop = active.offsetTop;
    else if (active.offsetTop + active.offsetHeight > el.scrollTop + el.clientHeight) {
      el.scrollTop = active.offsetTop + active.offsetHeight - el.clientHeight;
    }
  }, [moves.length, open]);

  return (
    <section className={s.history} data-open={open || undefined} aria-label="Move history">
      <div className={s.historyTop}>
        <strong>Move history</strong>
        <button aria-expanded={open} className={s.disclosure} onClick={() => setOpen(!open)}>
          Move history <ChevronDown size={14} />
        </button>
      </div>
      <div className={s.moveList} ref={list}>
        {!moves.length ? <div className={s.empty}>No moves yet</div> :
          Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
            <div className={s.pair} key={i}>
              <span>{i + 1}.</span>
              {moves.slice(i * 2, i * 2 + 2).map((move, j) => {
                const ply = i * 2 + j + 1;
                return <span key={ply} aria-current={moves.length === ply ? "step" : undefined}>{move.san}</span>;
              })}
            </div>
          ))}
      </div>
    </section>
  );
}
