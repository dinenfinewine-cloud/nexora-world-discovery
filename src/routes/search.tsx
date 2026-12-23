import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArticleCard, EmptyState, GameCard, PageHero, SectionHeading, VideoCard } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { VideoDialog } from "@/components/site/VideoDialog";
import { articlesQuery, gamesQuery, photosQuery, videosQuery, type Video } from "@/lib/content";
import { noindex, seo } from "@/lib/seo";

export function matches(term: string, ...fields: (string | null | undefined)[]): boolean {
  const needle = term.trim().toLowerCase();
  if (!needle) return false;
  return fields.some((f) => (f ?? "").toLowerCase().includes(needle));
}

const searchData = queryOptions({
  queryKey: ["search-data"],
  queryFn: async () => {
    const [games, articles, videos, photos] = await Promise.all([
      gamesQuery.queryFn!({} as never),
      articlesQuery.queryFn!({} as never),
      videosQuery.queryFn!({} as never),
      photosQuery.queryFn!({} as never),
    ]);
    return { games, articles, videos, photos };
  },
});

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>): { q?: string } => {
    const q = s["q"];
    return typeof q === "string" && q.trim() ? { q: q.slice(0, 80) } : {};
  },
  head: () => ({
    meta: [...seo("Search", "Search games, articles, videos and photos on NEXORA."), noindex],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(searchData),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(searchData);
  const [term, setTerm] = useState(q ?? "");
  const [playing, setPlaying] = useState<Video | null>(null);

  const query = q ?? "";
  const games = data.games.filter((g) => matches(query, g.title, g.description, g.category));
  const articles = data.articles.filter((a) => matches(query, a.title, a.excerpt, a.category));
  const videos = data.videos.filter((v) => matches(query, v.title, v.description, v.channel, v.category));
  const photos = data.photos.filter((p) => matches(query, p.title, p.category));
  const total = games.length + articles.length + videos.length + photos.length;

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = term.trim();
    void navigate({ to: ".", search: next ? { q: next } : {} });
  }

  return (
    <>
      <PageHero eyebrow="Search" title="Find it on NEXORA">
        <form onSubmit={submit} role="search" className="mt-2 flex max-w-xl gap-2">
          <label htmlFor="search-input" className="sr-only">
            Search
          </label>
          <Input
            id="search-input"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Try “space”, “puzzle” or “ocean”"
            maxLength={80}
            className="h-12 bg-card text-base"
          />
          <Button type="submit" className="bg-brand-gradient h-12 text-primary-foreground">
            <Search className="size-4" /> Search
          </Button>
        </form>
      </PageHero>
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        {!query ? (
          <EmptyState>Type something above to search games, articles, videos and photos.</EmptyState>
        ) : total === 0 ? (
          <EmptyState>Nothing matched “{query}”. Try a different word.</EmptyState>
        ) : (
          <>
            <p className="text-muted-foreground" aria-live="polite">
              {total} result{total === 1 ? "" : "s"} for “{query}”
            </p>
            {games.length > 0 && (
              <section>
                <SectionHeading title="Games" />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {games.map((g) => (
                    <GameCard key={g.id} game={g} />
                  ))}
                </div>
              </section>
            )}
            {articles.length > 0 && (
              <section>
                <SectionHeading title="Articles" />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {articles.map((a) => (
                    <ArticleCard key={a.id} article={a} />
                  ))}
                </div>
              </section>
            )}
            {videos.length > 0 && (
              <section>
                <SectionHeading title="Videos" />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {videos.map((v) => (
                    <VideoCard key={v.id} video={v} onPlay={setPlaying} />
                  ))}
                </div>
              </section>
            )}
            {photos.length > 0 && (
              <section>
                <SectionHeading title="Photos" />
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {photos.map((p) => (
                    <Link key={p.id} to="/gallery" search={{ cat: p.category }} className="hover-lift overflow-hidden rounded-xl border">
                      <img src={p.image_url} alt={p.title} loading="lazy" className="aspect-4/3 size-full object-cover" />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
      <VideoDialog video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
