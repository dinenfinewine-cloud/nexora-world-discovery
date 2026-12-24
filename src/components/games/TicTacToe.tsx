import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { tttComputerMove, tttFull, tttWinner, type Board, type Mark } from "@/lib/game-rules";

type Mode = "computer" | "friend";
const EMPTY: Board = Array<Mark | null>(9).fill(null);

export default function TicTacToe() {
  const [mode, setMode] = useState<Mode>("computer");
  const [board, setBoard] = useState<Board>(EMPTY);
  const [turn, setTurn] = useState<Mark>("X");
  const [tally, setTally] = useState({ X: 0, O: 0, draw: 0 });
  const [counted, setCounted] = useState(false);

  const won = tttWinner(board);
  const done = won !== null || tttFull(board);

  useEffect(() => {
    if (!done || counted) return;
    setCounted(true);
    setTally((t) => (won ? { ...t, [won.mark]: t[won.mark] + 1 } : { ...t, draw: t.draw + 1 }));
  }, [done, counted, won]);

  // The computer plays O after a short pause.
  useEffect(() => {
    if (mode !== "computer" || turn !== "O" || done) return;
    const timer = setTimeout(() => {
      const move = tttComputerMove(board, "O", (o) => o[Math.floor(Math.random() * o.length)] ?? 0);
      if (move === null) return;
      const next = [...board];
      next[move] = "O";
      setBoard(next);
      setTurn("X");
    }, 450);
    return () => clearTimeout(timer);
  }, [mode, turn, done, board]);

  const reset = () => {
    setBoard(EMPTY);
    setTurn("X");
    setCounted(false);
  };

  const play = (i: number) => {
    if (done || board[i] || (mode === "computer" && turn === "O")) return;
    const next = [...board];
    next[i] = turn;
    setBoard(next);
    setTurn(turn === "X" ? "O" : "X");
  };

  const changeMode = (m: Mode) => {
    setMode(m);
    setTally({ X: 0, O: 0, draw: 0 });
    reset();
  };

  const oName = mode === "computer" ? "Computer" : "Player O";
  const xName = mode === "computer" ? "You" : "Player X";
  const status = won
    ? `${won.mark === "X" ? xName : oName} ${won.mark === "X" && mode === "computer" ? "win" : "wins"}!`
    : done
      ? "It's a draw."
      : mode === "computer"
        ? turn === "X"
          ? "Your turn (X)"
          : "Computer is thinking…"
        : `Player ${turn}'s turn`;

  return (
    <div className="mx-auto w-full max-w-md select-none">
      <div className="mb-4 grid grid-cols-2 gap-2" role="group" aria-label="Game mode">
        {(["computer", "friend"] as const).map((m) => (
          <Button
            key={m}
            variant={mode === m ? "default" : "outline"}
            className={mode === m ? "bg-brand-gradient text-primary-foreground" : ""}
            aria-pressed={mode === m}
            onClick={() => changeMode(m)}
          >
            {m === "computer" ? "vs Computer" : "2 Players"}
          </Button>
        ))}
      </div>
      <p className="mb-3 text-center font-display text-lg font-semibold" role="status">
        {status}
      </p>
      <div className="grid aspect-square grid-cols-3 gap-2 rounded-xl border bg-card p-3">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            onClick={() => play(i)}
            aria-label={cell ? `Square ${i + 1}: ${cell}` : `Square ${i + 1}, empty`}
            className={`flex touch-manipulation items-center justify-center rounded-lg font-display text-5xl font-bold transition-colors sm:text-6xl ${
              won?.line.includes(i) ? "bg-brand-gradient text-primary-foreground" : "bg-secondary hover:bg-accent"
            } ${cell === "X" && !won?.line.includes(i) ? "text-primary" : ""}`}
          >
            {cell}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
        <p className="rounded-lg border bg-card p-2">
          {xName} (X)
          <span className="block font-display text-xl font-bold">{tally.X}</span>
        </p>
        <p className="rounded-lg border bg-card p-2">
          Draws
          <span className="block font-display text-xl font-bold">{tally.draw}</span>
        </p>
        <p className="rounded-lg border bg-card p-2">
          {oName} (O)
          <span className="block font-display text-xl font-bold">{tally.O}</span>
        </p>
      </div>
      <Button onClick={reset} className="bg-brand-gradient mt-4 w-full text-primary-foreground">
        {done ? "Play again" : "Restart round"}
      </Button>
    </div>
  );
}
