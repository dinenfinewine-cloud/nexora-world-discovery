import { lazy, Suspense, useRef, type ComponentType, type LazyExoticComponent } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { safeUrl, type Game } from "@/lib/content";

const BUILTIN: Record<string, LazyExoticComponent<ComponentType>> = {
  snake: lazy(() => import("./Snake")),
  merge: lazy(() => import("./Merge")),
  memory: lazy(() => import("./Memory")),
  racer: lazy(() => import("./Racer")),
  shooter: lazy(() => import("./Shooter")),
  tictactoe: lazy(() => import("./TicTacToe")),
  rps: lazy(() => import("./RockPaperScissors")),
};

export const BUILTIN_KEYS = Object.keys(BUILTIN);

function Loading() {
  return <div className="mx-auto aspect-square w-full max-w-md animate-pulse rounded-xl bg-muted" />;
}

export function GamePlayer({ game }: { game: Game }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const Builtin = game.kind === "builtin" && game.builtin_key ? BUILTIN[game.builtin_key] : undefined;

  if (Builtin) {
    return (
      <ClientOnly fallback={<Loading />}>
        <Suspense fallback={<Loading />}>
          <Builtin />
        </Suspense>
      </ClientOnly>
    );
  }

  const url = game.kind === "embed" ? safeUrl(game.embed_url) : null;
  if (!url) {
    return (
      <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        This game is not available right now.
      </p>
    );
  }

  return (
    <div>
      <div className="aspect-[3/4] w-full overflow-hidden rounded-xl border bg-card sm:aspect-video">
        <iframe
          ref={frame}
          src={url}
          title={game.title}
          className="size-full"
          allow="fullscreen; gamepad; autoplay"
          sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
          loading="lazy"
        />
      </div>
      <Button variant="outline" size="sm" className="mt-3" onClick={() => void frame.current?.requestFullscreen()}>
        <Maximize className="size-4" /> Full screen
      </Button>
    </div>
  );
}
