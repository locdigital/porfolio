import type { ComponentProps } from "react";
import { ChartNoAxesColumn, ChevronDown } from "@/components/icons/f7";
import type { Controller } from "./useChessGame";
import s from "./chess.module.css";

export function Tool({ label, children, ...props }: ComponentProps<"button"> & { label: string }) {
  return <button type="button" className={s.tool} aria-label={label} title={label} {...props}>{children}</button>;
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
