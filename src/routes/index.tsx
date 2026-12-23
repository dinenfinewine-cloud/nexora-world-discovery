import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Gamepad2, Image as ImageIcon, Leaf, PlayCircle, Search, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdSlot } from "@/components/site/AdSlot";
import { ArticleCard, GameCard, SectionHeading, VideoCard } from "@/components/site/Cards";
import { VideoDialog } from "@/components/site/VideoDialog";
import { articlesQuery, formatDate, gamesQuery, photosQuery, videosQuery, type Video } from "@/lib/content";
import { seo, TAGLINE } from "@/lib/seo";
import hero from "@/assets/nexora-hero.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo(
      "NEXORA",
      "Welcome to NEXORA: play online games, read science, technology and space articles, explore nature, watch videos and browse photos.",
    ),
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(gamesQuery),
      context.queryClient.ensureQueryData(articlesQuery),
      context.queryClient.ensureQueryData(videosQuery),
      context.queryClient.ensureQueryData(photosQuery),
    ]),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="mx-auto max-w-xl p-10 text-center text-muted-foreground">
      The home page could not load: {error.message}
    </p>
  ),
  notFoundComponent: () => <p className="p-10 text-center">Page not found.</p>,
  component: Index,
});

const ZONES = [
  { to: "/games", label: "Gaming Zone", text: "Action, racing, puzzle and arcade games.", Icon: Gamepad2 },
  { to: "/learn", label: "Learning Zone", text: "Science, technology, space and facts.", Icon: BookOpen },
  { to: "/nature", label: "Nature World", text: "Animals, birds, forests and oceans.", Icon: Leaf },
  { to: "/videos", label: "Video Zone", text: "Educational, gaming and fun videos.", Icon: PlayCircle },
  { to: "/gallery", label: "Photo Gallery", text: "A growing collection of images.", Icon: ImageIcon },
  { to: "/quiz", label: "Knowledge Quiz", text: "Test what you know.", Icon: Trophy },
] as const;

function Index() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [playing, setPlaying] = useState<Video | null>(null);
  const { data: games } = useSuspenseQuery(gamesQuery);
  const { data: articles } = useSuspenseQuery(articlesQuery);
  const { data: videos } = useSuspenseQuery(videosQuery);
  const { data: photos } = useSuspenseQuery(photosQuery);

  const featured = <T extends { featured: boolean }>(items: T[], n: number) => {
    const picked = items.filter((i) => i.featured);
    return (picked.length ? picked : items).slice(0, n);
  };

  const latest = [
    ...articles.map((a) => ({ id: a.id, kind: "Article", title: a.title, date: a.created_at, slug: a.slug })),
    ...games.map((g) => ({ id: g.id, kind: "Game", title: g.title, date: g.created_at, slug: g.slug })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (term) void navigate({ to: "/search", search: { q: term } });
  }

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img
          src={hero.url}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-10 size-full object-cover opacity-70 dark:opacity-80"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/50 via-background/70 to-background" />
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-20 text-center sm:pb-28 sm:pt-28">
          <p className="animate-fade-up text-sm font-semibold uppercase tracking-[0.3em] text-primary">
            Welcome to NEXORA
          </p>
          <h1
            className="animate-fade-up mx-auto mt-5 max-w-4xl text-4xl font-bold leading-tight sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "0.1s" }}
          >
            Explore More. Learn More. <span className="text-gradient">Play More.</span>
          </h1>
          <p
            className="animate-fade-up mx-auto mt-5 max-w-2xl text-lg text-muted-foreground"
            style={{ animationDelay: "0.2s" }}
          >
            One place for games you can play right now, articles that explain the world, and the beauty of nature.
          </p>
          <form
            onSubmit={onSearch}
            role="search"
            className="animate-fade-up glass mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full p-1.5 pl-5"
            style={{ animationDelay: "0.3s" }}
          >
            <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="home-search" className="sr-only">
              Search NEXORA
            </label>
            <Input
              id="home-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search games, articles, videos…"
              maxLength={80}
              className="min-w-0 flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            />
            <Button type="submit" className="bg-brand-gradient shrink-0 rounded-full text-primary-foreground">
              Search
            </Button>
          </form>
          <div
            className="animate-fade-up mt-8 flex flex-wrap justify-center gap-3"
            style={{ animationDelay: "0.4s" }}
          >
            <Button asChild size="lg" className="bg-brand-gradient shadow-glow rounded-full text-primary-foreground">
              <Link to="/games">
                Explore Now <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/learn">Start learning</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-4">
        <section aria-label="Explore NEXORA" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ZONES.map(({ to, label, text, Icon }) => (
            <Link key={to} to={to} className="hover-lift group flex items-center gap-4 rounded-xl border bg-card p-5">
              <span className="bg-brand-gradient flex size-12 shrink-0 items-center justify-center rounded-xl text-primary-foreground">
                <Icon className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-semibold">{label}</span>
                <span className="block text-sm text-muted-foreground">{text}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </section>

        <section>
          <SectionHeading
            title="Featured games"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/games">All games</Link>
              </Button>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured(games, 4).map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </section>

        <AdSlot placement="home" />

        <section>
          <SectionHeading
            title="Featured articles"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/learn">All articles</Link>
              </Button>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured(articles, 6).map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeading
            title="Featured videos"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/videos">All videos</Link>
              </Button>
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured(videos, 4).map((v) => (
              <VideoCard key={v.id} video={v} onPlay={setPlaying} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeading
            title="Featured photos"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/gallery">Open gallery</Link>
              </Button>
            }
          />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {featured(photos, 4).map((p) => (
              <Link key={p.id} to="/gallery" className="hover-lift overflow-hidden rounded-xl border">
                <img src={p.image_url} alt={p.title} loading="lazy" className="aspect-4/3 size-full object-cover" />
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionHeading title="Latest updates" />
          <ul className="divide-y rounded-xl border bg-card">
            {latest.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.kind === "Game" ? "/games/$slug" : "/articles/$slug"}
                  params={{ slug: item.slug }}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 transition-colors hover:bg-accent"
                >
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">{item.kind}</span>
                  <span className="truncate font-medium">{item.title}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(item.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="sr-only">{TAGLINE}</p>
        </section>
      </div>
      <VideoDialog video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
