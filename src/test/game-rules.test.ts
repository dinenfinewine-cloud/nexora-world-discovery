import { describe, expect, it } from "vitest";
import { rpsResult, tttComputerMove, tttFull, tttWinner, type Board } from "@/lib/game-rules";

const b = (s: string): Board => [...s].map((c) => (c === "X" || c === "O" ? c : null));

describe("Tic Tac Toe rules", () => {
  it("finds three in a row, column and diagonal", () => {
    expect(tttWinner(b("XXX-O-O--"))?.mark).toBe("X");
    expect(tttWinner(b("OX-OX-O--"))?.mark).toBe("O");
    expect(tttWinner(b("X-O-X-O-X"))?.line).toEqual([0, 4, 8]);
  });
  it("reports no winner on a full drawn board", () => {
    const board = b("XOXXOOOXX");
    expect(tttWinner(board)).toBeNull();
    expect(tttFull(board)).toBe(true);
  });
  it("computer takes a win before blocking, and blocks otherwise", () => {
    expect(tttComputerMove(b("XX-OO----"), "O", (o) => o[0] ?? 0)).toBe(5);
    expect(tttComputerMove(b("XX--O----"), "O", (o) => o[0] ?? 0)).toBe(2);
  });
});

describe("Rock Paper Scissors rules", () => {
  it("rock beats scissors, scissors beats paper, paper beats rock", () => {
    expect(rpsResult("rock", "scissors")).toBe("win");
    expect(rpsResult("scissors", "paper")).toBe("win");
    expect(rpsResult("paper", "rock")).toBe("win");
    expect(rpsResult("rock", "paper")).toBe("lose");
    expect(rpsResult("paper", "paper")).toBe("draw");
  });
});
