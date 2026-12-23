import { useEffect, useState } from "react";
import { GameFrame, useBest, type Phase } from "./shared";

const SYMBOLS = ["🚀", "🌍", "🦋", "🐘", "🌊", "🌲", "⭐", "🎮"];

function shuffled(): string[] {
  const deck = [...SYMBOLS, ...SYMBOLS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = deck[i] ?? "";
    deck[i] = deck[j] ?? "";
    deck[j] = a;
  }
  return deck;
}

export default function Memory() {
  const [deck, setDeck] = useState<string[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [best, reportBest] = useBest("memory-pairs");

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    if (a === undefined || b === undefined) return;
    if (deck[a] === deck[b]) {
      setMatched((m) => [...m, a, b]);
      setOpen([]);
      return;
    }
    const timer = setTimeout(() => setOpen([]), 700);
    return () => clearTimeout(timer);
  }, [open, deck]);

  useEffect(() => {
    if (phase === "playing" && deck.length > 0 && matched.length === deck.length) {
      setPhase("over");
      reportBest(Math.max(1, 100 - moves));
    }
  }, [matched, deck, phase, moves, reportBest]);

  const start = () => {
    setDeck(shuffled());
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setPhase("playing");
  };

  const flip = (i: number) => {
    if (phase !== "playing" || open.length === 2 || open.includes(i) || matched.includes(i)) return;
    setOpen((o) => [...o, i]);
    if (open.length === 1) setMoves((m) => m + 1);
  };

  return (
    <GameFrame
      score={moves}
      scoreLabel="Moves"
      best={best}
      phase={phase}
      onStart={start}
      help="Flip two cards at a time and find all eight pairs. Fewer moves earn a higher best score."
    >
      <div className="grid aspect-square grid-cols-4 gap-2 p-3">
        {(deck.length ? deck : Array<string>(16).fill("")).map((symbol, i) => {
          const shown = open.includes(i) || matched.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => flip(i)}
              aria-label={shown ? `Card ${i + 1}: ${symbol}` : `Card ${i + 1}, face down`}
              className={`flex items-center justify-center rounded-lg text-3xl transition-all duration-200 ${
                shown ? "bg-accent" : "bg-brand-gradient hover:opacity-90"
              } ${matched.includes(i) ? "opacity-60" : ""}`}
            >
              {shown ? symbol : ""}
            </button>
          );
        })}
      </div>
    </GameFrame>
  );
}
