import type { ComponentProps } from "react";
import { ChartNoAxesColumn, Check, ChevronDown, Copy, Download, Keyboard, Sliders } from "@/components/icons/f7";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { copyToClipboard, notify } from "@/lib/notify";
import { download, themes, type Theme } from "./game";
import type { Controller } from "./useChessGame";
import s from "./chess.module.css";

export function Tool({ label, children, ...props }: ComponentProps<"button"> & { label: string }) {
  return <button type="button" className={s.tool} aria-label={label} title={label} {...props}>{children}</button>;
}

export function BoardSettings({ controller: c }: { controller: Controller }) {
  async function copy() {
    const success = await copyToClipboard(c.position.fen());
    notify({ type: success ? "success" : "error", message: success ? "Position copied" : "Couldn’t copy position." });
  }

  return (
    <Popover>
      <PopoverTrigger className={s.tool} aria-label="Board settings" title="Board settings"><Sliders /></PopoverTrigger>
      <PopoverContent align="end" collisionPadding={12} className={s.popover} aria-label="Board settings">
        <strong>Board theme</strong>
        <div className={s.themes}>
          {(Object.keys(themes) as Theme[]).map(name => (
            <button key={name} aria-pressed={name === c.game.theme} onClick={() => c.update({ theme: name })}>
              <span className={s.swatch}>{themes[name].map(fill => <span key={fill} style={{ background: fill }} />)}</span>
              {name}
              {name === c.game.theme && <Check size={15} />}
            </button>
          ))}
        </div>
        <label className={s.toggle}>Auto-queen
          <input type="checkbox" checked={c.game.autoQueen} onChange={e => c.update({ autoQueen: e.target.checked })} />
        </label>
        <div className={s.exports}>
          <button onClick={() => download(c.game)}><Download size={15} /> Export PGN</button>
          <button onClick={copy}><Copy size={15} /> Copy FEN</button>
        </div>
        <p>Draws are automatic on threefold repetition or after 50 moves without a capture or pawn move.</p>
        <div className={s.credits}>
          <span>Stockfish 19{c.engine.lite && " Lite"} · WASM</span>
          <a href="/chess/credits.txt" target="_blank" rel="noopener">Licenses</a>
        </div>
        <div className={s.credits}>
          <a href="/vendor/stockfish/19.0.2/GPL-3.0.txt" target="_blank" rel="noopener">GPL v3</a>
          <a href="https://github.com/nmrugg/stockfish.js/archive/refs/tags/v19.0.2.tar.gz">Engine source</a>
        </div>
      </PopoverContent>
    </Popover>
  );
}

const keys = [
  ["F", "Toggle focus mode"], ["M", "Toggle sound"],
  ["N", "New game"], ["Esc", "Close or exit focus"],
];

export function Shortcuts() {
  return (
    <Popover>
      <PopoverTrigger className={s.tool} aria-label="Keyboard shortcuts" title="Keyboard shortcuts"><Keyboard /></PopoverTrigger>
      <PopoverContent align="end" className={s.popover} collisionPadding={12} aria-label="Keyboard shortcuts">
        <strong>Keyboard shortcuts</strong>
        <dl className={s.data}>{keys.map(([key, label]) =>
          <div key={key}><dt>{label}</dt><dd><kbd>{key}</kbd></dd></div>)}</dl>
        <p>On the board, use the arrow keys to move and Enter or Space to select.</p>
      </PopoverContent>
    </Popover>
  );
}

export function PersonalStats({ controller: c }: { controller: Controller }) {
  const { stats } = c.game;
  const total = stats.wins + stats.draws + stats.losses;
  return (
    <details className={s.stats}>
      <summary><ChartNoAxesColumn size={16} /> Personal stats <ChevronDown size={15} /></summary>
      <dl className={s.data}>
        <div><dt>Games played</dt><dd>{total}</dd></div>
        <div><dt>Wins</dt><dd>{stats.wins}</dd></div>
        <div><dt>Draws</dt><dd>{stats.draws}</dd></div>
        <div><dt>Losses</dt><dd>{stats.losses}</dd></div>
        <div><dt>Win rate</dt><dd>{(total ? stats.wins * 100 / total : 0).toFixed(1)}%</dd></div>
        <div><dt>Winning streak</dt><dd>{stats.streak}</dd></div>
        <div><dt>Best winning streak</dt><dd>{stats.best}</dd></div>
      </dl>
      <button className={s.reset} onClick={() => c.setModal("reset")}>Reset statistics</button>
    </details>
  );
}
