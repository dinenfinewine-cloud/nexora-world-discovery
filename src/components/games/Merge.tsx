import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useBest, useDirectionKeys, type Phase } from "./shared";

type Dir = "up" | "down" | "left" | "right";
type Grid = number[];
const at = (g: Grid, i: number) => g[i] ?? 0;

function addTile(grid: Grid): Grid {
  const empty = grid.flatMap((v, i) => (v === 0 ? [i] : []));
  const spot = empty[Math.floor(Math.random() * empty.length)];
  if (spot === undefined) return grid;
  const next = [...grid];
  next[spot] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideLine(line: number[]): { line: number[]; gained: number } {
  const tiles = line.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    const a = tiles[i] ?? 0;
    if (a === tiles[i + 1]) {
      out.push(a * 2);
      gained += a * 2;
      i++;
    } else out.push(a);
  }
  while (out.length < 4) out.push(0);
  return { line: out, gained };
}

/** Index of the n-th cell of a line when sliding towards `dir`. */
function cell(dir: Dir, lineNo: number, n: number): number {
  if (dir === "left") return lineNo * 4 + n;
  if (dir === "right") return lineNo * 4 + (3 - n);
  if (dir === "up") return n * 4 + lineNo;
  return (3 - n) * 4 + lineNo;
}

export function move(grid: Grid, dir: Dir): { grid: Grid; gained: number; moved: boolean } {
  const next = [...grid];
  let gained = 0;
  for (let l = 0; l < 4; l++) {
    const res = slideLine([0, 1, 2, 3].map((n) => at(grid, cell(dir, l, n))));
    gained += res.gained;
    res.line.forEach((v, n) => {
      next[cell(dir, l, n)] = v;
    });
  }
  return { grid: next, gained, moved: next.some((v, i) => v !== grid[i]) };
}

const canMove = (grid: Grid) => (["up", "down", "left", "right"] as Dir[]).some((d) => move(grid, d).moved);

const TILE: Record<number, string> = {
  0: "bg-muted/60 text-transparent",
  2: "bg-secondary text-secondary-foreground",
  4: "bg-accent text-accent-foreground",
};

export default function Merge() {
  const [grid, setGrid] = useState<Grid>(() => Array<number>(16).fill(0));
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [best, reportBest] = useBest("merge");
  const touch = useRef<{ x: number; y: number } | null>(null);

  const play = useCallback(
    (dir: Dir) => {
      const res = move(grid, dir);
      if (!res.moved) return;
      const next = addTile(res.grid);
      setGrid(next);
      setScore((s) => s + res.gained);
      if (!canMove(next)) setPhase("over");
    },
    [grid],
  );
  useDirectionKeys(phase === "playing", play);

  useEffect(() => {
    if (phase === "over") reportBest(score);
  }, [phase, score, reportBest]);

  const start = () => {
    setGrid(addTile(addTile(Array<number>(16).fill(0))));
    setScore(0);
    setPhase("playing");
  };

  return (
    <GameFrame
      score={score}
      best={best}
      phase={phase}
      onStart={start}
      help="Swipe or use the arrow keys. Matching numbers merge. Can you reach 2048?"
    >
      <div
        className="grid aspect-square touch-none grid-cols-4 gap-2 p-3"
        onPointerDown={(e) => {
          touch.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const from = touch.current;
          touch.current = null;
          if (!from || phase !== "playing") return;
          const dx = e.clientX - from.x;
          const dy = e.clientY - from.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
        }}
      >
        {grid.map((v, i) => (
          <div
            key={i}
            className={`flex items-center justify-center rounded-lg font-display text-xl font-bold transition-colors sm:text-2xl ${
              TILE[v] ?? (v < 128 ? "bg-primary text-primary-foreground" : "bg-brand-gradient text-primary-foreground")
            }`}
          >
            {v || "0"}
          </div>
        ))}
      </div>
    </GameFrame>
  );
}
