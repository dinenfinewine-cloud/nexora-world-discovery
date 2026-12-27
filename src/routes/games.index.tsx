import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AdSlot } from "@/components/site/AdSlot";
import { EmptyState, GameCard, PageHero } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { GAME_CATEGORIES, gamesQuery, label } from "@/lib/content";
import { seo } from "@/lib/seo";

function gamesSearch(search: Record<string, unknown>): { cat?: string; q?: string } {
  const cat = search["cat"];
  const q = search["q"];
  return {
    ...(typeof cat === "string" && cat ? { cat } : {}),
    ...(typeof q === "string" && q ? { q: q.slice(0, 60) } : {}),
  };
}

export const Route = createFileRoute("/games/")({
  validateSearch: gamesSearch,
  head: () => ({
    meta: seo(
      "Online Games — Play Free in Your Browser",
      "Play Snake, Tic Tac Toe, 2048, Memory Cards, Rock Paper Scissors and more on NEXORA. Free games that work on Android phones and computers.",
    ),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(gamesQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: GamesPage,
});

const chip = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";
const chipOn = "bg-brand-gradient border-transparent text-primary-foreground";
const chipOff = "bg-card text-muted-foreground hover:text-foreground";

function GamesPage() {
  const { cat, q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(gamesQuery);
  const term = q.trim().toLowerCase();
  const games = data.filter(
    (g) =>
      (!cat || g.category === cat) &&
      (!term || `${g.title} ${g.description} ${g.category}`.toLowerCase().includes(term)),
  );

  const setQuery = (value: string) =>
    void navigate({
      to: ".",
      search: (prev) => ({ ...(prev.cat ? { cat: prev.cat } : {}), ...(value ? { q: value } : {}) }),
      replace: true,
      resetScroll: false,
    });

  return (
    <>
      <PageHero eyebrow="Online Games" title="Play instantly, on any device">
        No downloads. Pick a game and start playing in your browser, on your phone or computer.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="relative mb-5 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="game-search" className="sr-only">
            Search games
          </label>
          <Input
            id="game-search"
            value={q}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games…"
            maxLength={60}
            className="h-11 rounded-full px-10"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Categories">
          <Link
            from={Route.fullPath}
            to="."
            search={(prev) => (prev.q ? { q: prev.q } : {})}
            resetScroll={false}
            className={`${chip} ${cat ? chipOff : chipOn}`}
          >
            All
          </Link>
          {GAME_CATEGORIES.map((c) => (
            <Link
              key={c}
              from={Route.fullPath}
              to="."
              search={(prev) => ({ ...(prev.q ? { q: prev.q } : {}), cat: c })}
              resetScroll={false}
              className={`${chip} ${cat === c ? chipOn : chipOff}`}
            >
              {label(c)}
            </Link>
          ))}
        </div>
        <p className="mb-4 text-sm text-muted-foreground" role="status">
          {games.length} {games.length === 1 ? "game" : "games"}
        </p>
        {games.length === 0 ? (
          <EmptyState>No games match your search. Try another word or category.</EmptyState>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {games.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        )}
               <div className="mt-8 rounded-2xl border bg-card p-6">
          <h2 className="text-2xl font-bold">🔥 Free Fire Guide</h2>
          <p className="mt-2 text-muted-foreground">
            Learn about Free Fire characters, maps, weapons and beginner tips.
          </p>
          <Link
            to="/games/free-fire"
            className="mt-4 inline-block rounded-full bg-primary px-5 py-3 text-primary-foreground"
          >
            Explore Free Fire
          </Link>
        </div> <div className="mt-10">
          <AdSlot placement="games" />
        </div>
      </div>
    </>
  );
}
