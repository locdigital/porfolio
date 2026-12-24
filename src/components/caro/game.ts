export const size = 15;
export type Mark = "X" | "O";
export type Board = (Mark | null)[];
export const emptyBoard = (): Board => Array(size * size).fill(null);

// Share the same five-cell windows between the referee and the computer.
const lines: number[][] = [];
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
      if (x + 4 * dx < 0 || x + 4 * dx >= size || y + 4 * dy >= size) continue;
      lines.push(Array.from({ length: 5 }, (_, i) => (y + i * dy) * size + x + i * dx));
    }
  }
}

export function winningLine(board: Board) {
  return lines.find(line => board[line[0]] && line.every(i => board[i] === board[line[0]]));
}

export function chooseMove(board: Board) {
  const center = (size - 1) / 2;
  const scores = board.map((_, i) =>
    -Math.hypot(i % size - center, Math.floor(i / size) - center));
  // A win outranks a block, then favor moves creating multiple threats.
  const attack = [0, 3, 36, 600, 1_000_000];
  const defend = [0, 2, 26, 480, 30_000];
  for (const line of lines) {
    let x = 0, o = 0;
    for (const i of line) {
      if (board[i] === "X") x++;
      if (board[i] === "O") o++;
    }
    if (x && o) continue;
    for (const i of line) {
      if (!board[i]) scores[i] += o ? attack[o] : defend[x];
    }
  }
  return scores.reduce((best, score, i) =>
    !board[i] && (best < 0 || score > scores[best]) ? i : best, -1);
}
