import type { Color, PieceSymbol } from "chess.js";

export const pieceNames = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

// Original Staunton silhouettes. Inlaid lines reverse on the ebony pieces.
export function ChessPiece({ color, type }: { color: Color; type: PieceSymbol }) {
  const ink = "#171815";
  const ivory = "#fffefa";
  const detail = color === "b" ? ivory : ink;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" fill={color === "b" ? ink : ivory}
      stroke={ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {type === "p" && (
        <>
          <path d="M11 41v-2c0-5 3.4-8.9 8.2-11-2.7-1.6-4.2-4-4.2-7.2 0-3 1.8-5.8 4.8-7.1A5.3 5.3 0 0 1 24 5.2a5.3 5.3 0 0 1 4.2 8.5c3 1.3 4.8 4.1 4.8 7.1 0 3.2-1.5 5.6-4.2 7.2 4.8 2.1 8.2 6 8.2 11v2Z" transform="translate(0 5) scale(1 .88)" />
        </>
      )}
      {type === "r" && (
        <>
          <path d="M8 42v-5h3v-4l4-3V18l-5-4V6h6v4h5V6h6v4h5V6h6v8l-5 4v12l4 3v4h3v5Z" />
          <path stroke={detail} strokeWidth="1.6" d="M11.5 14h25M15 18.5h18M15 29.5h18M12 33h24M11 37h26" />
        </>
      )}
      {type === "b" && (
        <>
          <path d="M24 34c-5 0-6.5 2-10.5 2-3 0-5.5-.8-8.5 3l2 3c6-3 12 3 17-2 5 5 11-1 17 2l2-3c-3-3.8-5.5-3-8.5-3-4 0-5.5-2-10.5-2Z" />
          <path d="M15 34c0-3 1-4.7 2.3-6.4C7 20 18 11 24 6c6 5 17 14 6.7 21.6C32 29.3 33 31 33 34c-6-1.6-12-1.6-18 0Z" />
          <circle cx="24" cy="5.4" r="2.7" />
          <path stroke={detail} d="M24 14v9m-4.5-4.5h9M17 27.7c4-1.5 10-1.5 14 0M16 31c5-1.5 11-1.5 16 0" fill="none" />
        </>
      )}
      {type === "n" && (
        <>
          <path d="M10 42c.3-5 2.4-8.3 7.2-12.1 4.2-3.4 6-6.6 6.6-10.3-2.4 3.5-5.3 4.2-8.3 6.2l-2.9 3.7c-1.5 1.9-3.2 1.3-5 .1l-2.1-2.1c-.8-.8-.7-2.1.1-3.5l7.8-12.8L13 5l5.3 3.4 4.3-5 .8 4.5C35.3 8.5 41 19.6 41 42Z" />
          <path d="M24 9.6C34 13 37.3 25 37.4 39M23.8 19.6l.6-3.1M6.3 27.5 10 26" fill="none" stroke={detail} strokeWidth="1.65" />
          <ellipse cx="16.1" cy="15.6" rx="1.55" ry="2.3" transform="rotate(32 16.1 15.6)" stroke="none" fill={detail} />
        </>
      )}
      {type === "q" && (
        <>
          <path d="m5 15 8 14c2.4 4.5 1 6.5-.4 9C11 44 37 44 35.4 38 34 35.5 32.6 33.5 35 29l8-14-10 9 2-15-7.2 14L24 6l-3.8 17L13 9l2 15Z" />
          <path d="M13 29c5-3 17-3 22 0M15 33c5-2 13-2 18 0M13 38c5-2.7 17-2.7 22 0" stroke={detail} strokeWidth="1.6" fill="none" />
          {[[5, 15], [13, 9], [24, 6], [35, 9], [43, 15]].map(([x, y]) =>
            <circle key={x} cx={x} cy={y} r="2.55" />)}
        </>
      )}
      {type === "k" && (
        <>
          <path d="M24 2.5v9m-4.5-5.8h9" strokeWidth="2.3" />
          <path d="M24 9c-5 4-7 7-5 13l5 6 5-6c2-6 0-9-5-13Z" />
          <path d="M12 30C-5 15 13 7 24 24 35 7 53 15 36 30l-2 9c-1 4.2-19 4.2-20 0Z" />
          <path d="M24 24v3.8M12.5 30c6-3 17-3 23 0M14 34c5-2.6 15-2.6 20 0M14.5 38.5c5-2.8 14-2.8 19 0" fill="none" stroke={detail} strokeWidth="1.65" />
          {color === "b" && <path d="M9.5 24c-5-11 7-9 14.5.5C31.5 15 44 13 38.5 24" stroke={detail} strokeWidth="1.3" fill="none" />}
        </>
      )}
    </svg>
  );
}
