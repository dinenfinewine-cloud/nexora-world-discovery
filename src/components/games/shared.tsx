import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export type Phase = "ready" | "playing" | "over";

/** Best score per game, kept on this device only. */
export function useBest(key: string): [number, (score: number) => void] {
  const [best, setBest] = useState(0);
  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(`nexora-best-${key}`)) || 0);
    } catch {
      /* storage blocked */
    }
  }, [key]);
  const report = useCallback(
    (score: number) => {
      setBest((prev) => {
        if (score <= prev) return prev;
        try {
          localStorage.setItem(`nexora-best-${key}`, String(score));
        } catch {
          /* storage blocked */
        }
        return score;
      });
    },
    [key],
  );
  return [best, report];
}

export function GameFrame({
  score,
  best,
  scoreLabel = "Score",
  phase,
  onStart,
  help,
  children,
  controls,
}: {
  score: number;
  best: number;
  scoreLabel?: string;
  phase: Phase;
  onStart: () => void;
  help: string;
  children: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md select-none">
      <div className="mb-3 flex items-center justify-between text-sm">
        <p>
          {scoreLabel}: <span className="font-display text-lg font-bold">{score}</span>
        </p>
        <p className="text-muted-foreground">Best: {best}</p>
      </div>
      <div className="relative overflow-hidden rounded-xl border bg-card">
        {children}
        {phase !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/85 p-6 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-bold">{phase === "over" ? "Game over" : "Ready?"}</p>
            {phase === "over" && <p className="text-muted-foreground">You scored {score}.</p>}
            <p className="max-w-xs text-sm text-muted-foreground">{help}</p>
            <Button onClick={onStart} className="bg-brand-gradient text-primary-foreground">
              {phase === "over" ? "Play again" : "Start game"}
            </Button>
          </div>
        )}
      </div>
      {controls && <div className="mt-4">{controls}</div>}
    </div>
  );
}

export function PadButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      className="flex size-14 touch-none items-center justify-center rounded-xl border bg-card text-xl active:bg-accent"
    >
      {children}
    </button>
  );
}

const ARROWS: Record<string, "up" | "down" | "left" | "right"> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

/** Arrow keys and WASD while the game runs; the page does not scroll. */
export function useDirectionKeys(active: boolean, onDir: (dir: "up" | "down" | "left" | "right") => void) {
  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      const dir = ARROWS[e.key];
      if (!dir) return;
      e.preventDefault();
      onDir(dir);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active, onDir]);
}
