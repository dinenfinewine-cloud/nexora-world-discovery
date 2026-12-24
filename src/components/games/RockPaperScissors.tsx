import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RPS_MOVES, rpsResult, type RpsMove } from "@/lib/game-rules";
import { useBest } from "./shared";

const ICON: Record<RpsMove, string> = { rock: "✊", paper: "✋", scissors: "✌️" };
const NAME: Record<RpsMove, string> = { rock: "Rock", paper: "Paper", scissors: "Scissors" };
const TEXT = { win: "You win this round!", lose: "Computer wins this round.", draw: "It's a draw." } as const;

type Round = { player: RpsMove; computer: RpsMove; result: "win" | "lose" | "draw" };

export default function RockPaperScissors() {
  const [round, setRound] = useState<Round | null>(null);
  const [tally, setTally] = useState({ win: 0, lose: 0, draw: 0 });
  const [streak, setStreak] = useState(0);
  const [best, reportBest] = useBest("rps-streak");

  const play = (player: RpsMove) => {
    const computer = RPS_MOVES[Math.floor(Math.random() * RPS_MOVES.length)] ?? "rock";
    const result = rpsResult(player, computer);
    setRound({ player, computer, result });
    setTally((t) => ({ ...t, [result]: t[result] + 1 }));
    const next = result === "win" ? streak + 1 : result === "draw" ? streak : 0;
    setStreak(next);
    reportBest(next);
  };

  const reset = () => {
    setRound(null);
    setTally({ win: 0, lose: 0, draw: 0 });
    setStreak(0);
  };

  return (
    <div className="mx-auto w-full max-w-md select-none">
      <div className="mb-3 flex items-center justify-between text-sm">
        <p>
          Win streak: <span className="font-display text-lg font-bold">{streak}</span>
        </p>
        <p className="text-muted-foreground">Best streak: {best}</p>
      </div>
      <div className="rounded-xl border bg-card p-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
          <div>
            <p className="text-sm text-muted-foreground">You</p>
            <p className="mt-1 text-6xl" aria-hidden="true">
              {round ? ICON[round.player] : "❔"}
            </p>
          </div>
          <p className="font-display text-xl font-bold text-muted-foreground">VS</p>
          <div>
            <p className="text-sm text-muted-foreground">Computer</p>
            <p className="mt-1 text-6xl" aria-hidden="true">
              {round ? ICON[round.computer] : "❔"}
            </p>
          </div>
        </div>
        <p className="mt-4 min-h-12 text-center font-display text-lg font-semibold" role="status">
          {round
            ? `${NAME[round.player]} vs ${NAME[round.computer]}. ${TEXT[round.result]}`
            : "Choose rock, paper or scissors."}
        </p>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {RPS_MOVES.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => play(m)}
            className="hover-lift flex touch-manipulation flex-col items-center gap-1 rounded-xl border bg-card p-4 font-medium active:bg-accent"
          >
            <span className="text-4xl" aria-hidden="true">
              {ICON[m]}
            </span>
            {NAME[m]}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
        {(["win", "draw", "lose"] as const).map((k) => (
          <p key={k} className="rounded-lg border bg-card p-2">
            {k === "win" ? "Wins" : k === "draw" ? "Draws" : "Losses"}
            <span className="block font-display text-xl font-bold">{tally[k]}</span>
          </p>
        ))}
      </div>
      <Button variant="outline" onClick={reset} className="mt-4 w-full">
        Reset scores
      </Button>
    </div>
  );
}
