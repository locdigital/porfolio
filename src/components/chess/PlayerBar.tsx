import { Cpu } from "@/components/icons/f7";
import type { Chess, Color, Move, PieceSymbol } from "chess.js";
import avatar from "@/assets/avatar.webp";
import { ChessPiece, pieceNames } from "./ChessPiece";
import { opposite, type Game } from "./game";
import styles from "./chess.module.css";

const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export default function PlayerBar({ game, position, moves, human }: {
  game: Game; position: Chess; moves: Move[]; human?: boolean;
}) {
  const color: Color = human ? game.player : opposite(game.player);
  const captured = moves.filter(m => m.color === color && m.captured)
    .map(m => m.captured as PieceSymbol).sort((a, b) => value[a] - value[b]);
  const advantage = position.board().flat().reduce((sum, p) =>
    p ? sum + (p.color === color ? 1 : -1) * value[p.type] : sum, 0);
  const active = position.turn() === color && (!game.outcome || moves.length < game.moves.length);
  return (
    <div className={styles.player}>
      <span className={styles.avatar}>
        {human ? <img src={avatar.src} alt="" width="30" height="30" draggable={false} /> : <Cpu size={18} />}
        {active && <span className={styles.active} aria-label="To move" role="img" />}
      </span>
      <div>
        <strong>{human ? "Phuc Loc Nguyen" : "Stockfish"}</strong>
        <div className={styles.meta}>{human ? "You" : game.level}</div>
      </div>
      <div className={styles.captures}>
        {captured.map((piece, i) => (
          <span key={i} role="img" aria-label={"Captured " + pieceNames[piece]}>
            <ChessPiece type={piece} color={opposite(color)} />
          </span>
        ))}
      </div>
      {advantage > 0 && <span className={styles.score}>+{advantage}</span>}
      <span className={styles.side} role="img" aria-label={color === "w" ? "White" : "Black"} data-color={color} />
    </div>
  );
}
