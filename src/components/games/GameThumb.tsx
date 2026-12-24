import { Car, Gamepad2, Puzzle, Rocket, Zap } from "lucide-react";
import type { Game } from "@/lib/content";

const ICONS: Record<string, typeof Gamepad2> = { action: Rocket, racing: Car, puzzle: Puzzle, arcade: Zap };
const tile = "flex items-center justify-center rounded-md bg-background/25 font-display font-bold text-primary-foreground";

function Art({ game }: { game: Game }) {
  switch (game.builtin_key) {
    case "snake":
      return (
        <div className="grid grid-cols-6 gap-1">
          {[1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 2, 0, 0, 0, 1, 1, 0].map((v, i) => (
            <span
              key={i}
              className={`size-5 rounded-sm ${v === 1 ? "bg-primary-foreground" : v === 2 ? "rounded-full bg-primary-foreground/60" : "bg-background/15"}`}
            />
          ))}
        </div>
      );
    case "merge":
      return (
        <div className="grid grid-cols-2 gap-1.5">
          {["2", "4", "8", "2048"].map((n) => (
            <span key={n} className={`${tile} h-11 w-14 ${n === "2048" ? "bg-background/60 text-sm" : "text-xl"}`}>
              {n}
            </span>
          ))}
        </div>
      );
    case "memory":
      return (
        <div className="grid grid-cols-4 gap-1.5">
          {["⭐", "", "", "🚀", "", "⭐", "", ""].map((s, i) => (
            <span key={i} className={`${tile} h-11 w-9 text-lg ${s ? "bg-background/60" : ""}`}>
              {s}
            </span>
          ))}
        </div>
      );
    case "tictactoe":
      return (
        <div className="grid grid-cols-3 gap-1.5">
          {["X", "O", "", "", "X", "O", "", "", "X"].map((s, i) => (
            <span key={i} className={`${tile} size-8 text-lg`}>
              {s}
            </span>
          ))}
        </div>
      );
    case "rps":
      return <span className="text-5xl tracking-widest">✊✋✌️</span>;
    default: {
      const Icon = ICONS[game.category] ?? Gamepad2;
      return <Icon className="size-14 text-primary-foreground/90" />;
    }
  }
}

export function GameThumb({ game }: { game: Game }) {
  return (
    <div className="bg-brand-gradient relative flex aspect-video items-center justify-center overflow-hidden">
      {game.thumbnail_url ? (
        <img src={game.thumbnail_url} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <div aria-hidden="true" className="transition-transform duration-300 group-hover:scale-110">
          <Art game={game} />
        </div>
      )}
    </div>
  );
}
