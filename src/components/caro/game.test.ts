import { expect, it } from "vitest";
import { chooseMove, emptyBoard, size, winningLine } from "./game";

it.each([1, size, size - 1, size + 1])("detects five with stride %i", step => {
  const board = emptyBoard();
  const line = Array.from({ length: 5 }, (_, i) => 5 + i * step);
  for (const cell of line) board[cell] = "X";
  expect(winningLine(board)).toEqual(line);
  board[line[2]] = "O";
  expect(winningLine(board)).toBeUndefined();
});

it("does not wrap across edges", () => {
  const board = emptyBoard();
  board.fill("O", size - 2, size + 3);
  expect(winningLine(board)).toBeUndefined();
});

it("blocks an immediate threat unless it can win now", () => {
  const board = emptyBoard();
  for (const i of [0, 1, 3, 4]) board[i] = "X";
  expect(chooseMove(board)).toBe(2);
  board.fill("O", size, size + 4);
  expect(chooseMove(board)).toBe(size + 4);
});
