import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/site/AdSlot";
import { GamePlayer } from "@/components/games/GamePlayer";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { gameQuery, label } from "@/lib/content";
import { noindex, seo } from "@/lib/seo";

export const Route = createFileRoute("/games/$slug")({
  loader: async ({ context, params }) => {
    const game = await context.queryClient.ensureQueryData(gameQuery(params.slug));
    if (!game) throw notFound();
    return { title: game.title, description: game.description };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo(`Play ${loaderData.title} Online`, loaderData.description || `Play ${loaderData.title} free on NEXORA.`)
      : [...seo("Game", "Play free online games on NEXORA."), noindex],
  }),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: GamePage,
});

function GamePage() {
  const { slug } = Route.useParams();
  const { data: game } = useSuspenseQuery(gameQuery(slug));
  if (!game) return <RouteNotFound />;
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/games" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All games
      </Link>
      <div className="mt-4 mb-6">
        <Badge variant="secondary">{label(game.category)}</Badge>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{game.title}</h1>
        {game.description && <p className="mt-2 text-muted-foreground">{game.description}</p>}
      </div>
      <GamePlayer game={game} />
      <div className="mt-10">
        <AdSlot placement="games" />
      </div>
    </div>
  );
}
