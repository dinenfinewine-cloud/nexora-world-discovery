export type Mark = "X" | "O";
export type Board = (Mark | null)[];

const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** The winning mark and its three cells, or null while nobody has three in a row. */
export function tttWinner(board: Board): { mark: Mark; line: readonly [number, number, number] } | null {
  for (const line of LINES) {
    const mark = board[line[0]];
    if (mark && mark === board[line[1]] && mark === board[line[2]]) return { mark, line };
  }
  return null;
}

export function tttFull(board: Board): boolean {
  return board.every((c) => c !== null);
}

/** Computer move: win if possible, else block, else centre, else the cell chosen by `pick`. */
export function tttComputerMove(board: Board, me: Mark, pick: (options: number[]) => number): number | null {
  const free = board.flatMap((c, i) => (c === null ? [i] : []));
  if (free.length === 0) return null;
  const other: Mark = me === "X" ? "O" : "X";
  for (const mark of [me, other]) {
    for (const i of free) {
      const next = [...board];
      next[i] = mark;
      if (tttWinner(next)?.mark === mark) return i;
    }
  }
  if (free.includes(4)) return 4;
  return pick(free);
}

export const RPS_MOVES = ["rock", "paper", "scissors"] as const;
export type RpsMove = (typeof RPS_MOVES)[number];

const BEATS: Record<RpsMove, RpsMove> = { rock: "scissors", paper: "rock", scissors: "paper" };

/** Result for the player: rock beats scissors, scissors beats paper, paper beats rock. */
export function rpsResult(player: RpsMove, computer: RpsMove): "win" | "lose" | "draw" {
  if (player === computer) return "draw";
  return BEATS[player] === computer ? "win" : "lose";
}
