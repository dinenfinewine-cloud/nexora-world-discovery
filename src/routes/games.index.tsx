import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AdSlot } from "@/components/site/AdSlot";
import { CategoryTabs, catSearch, EmptyState, GameCard, PageHero } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { GAME_CATEGORIES, gamesQuery } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/games/")({
  validateSearch: catSearch,
  head: () => ({
    meta: seo(
      "Gaming Zone — Free Online Games",
      "Play free HTML5 games in your browser on NEXORA: action, racing, puzzle and arcade games that work on phones and computers.",
    ),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(gamesQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: GamesPage,
});

function GamesPage() {
  const { cat } = Route.useSearch();
  const { data } = useSuspenseQuery(gamesQuery);
  const games = cat ? data.filter((g) => g.category === cat) : data;
  return (
    <>
      <PageHero eyebrow="Gaming Zone" title="Play instantly, on any device">
        No downloads. Pick a game and start playing in your browser.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <CategoryTabs to="/games" categories={GAME_CATEGORIES} active={cat} />
        {games.length === 0 ? (
          <EmptyState>No games in this category yet.</EmptyState>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {games.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        )}
        <div className="mt-10">
          <AdSlot placement="games" />
        </div>
      </div>
    </>
  );
}
