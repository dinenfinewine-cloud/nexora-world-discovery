import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Car, Gamepad2, Play, Puzzle, Rocket, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate, label, type ArticleSummary, type Game, type Video } from "@/lib/content";

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b">
      <div
        aria-hidden="true"
        className="bg-brand-gradient pointer-events-none absolute -top-32 left-1/2 size-[36rem] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
      />
      <div className="animate-fade-up relative mx-auto max-w-7xl px-4 py-14 sm:py-20">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-muted-foreground">{children}</div>}
      </div>
    </section>
  );
}

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <h2 className="truncate text-2xl font-bold sm:text-3xl">{title}</h2>
      {action}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">{children}</p>;
}

const GAME_ICONS: Record<string, typeof Gamepad2> = { action: Rocket, racing: Car, puzzle: Puzzle, arcade: Zap };

export function GameCard({ game }: { game: Game }) {
  const Icon = GAME_ICONS[game.category] ?? Gamepad2;
  return (
    <Link
      to="/games/$slug"
      params={{ slug: game.slug }}
      className="hover-lift group flex flex-col overflow-hidden rounded-xl border bg-card"
    >
      <div className="bg-brand-gradient relative flex aspect-video items-center justify-center overflow-hidden">
        {game.thumbnail_url ? (
          <img src={game.thumbnail_url} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <Icon className="size-14 text-primary-foreground/90 transition-transform duration-300 group-hover:scale-110" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <Badge variant="secondary" className="self-start">
          {label(game.category)}
        </Badge>
        <h3 className="mt-2 truncate text-lg font-semibold">{game.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{game.description}</p>
      </div>
    </Link>
  );
}

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link
      to="/articles/$slug"
      params={{ slug: article.slug }}
      className="hover-lift flex flex-col overflow-hidden rounded-xl border bg-card"
    >
      <div className="bg-brand-gradient aspect-video overflow-hidden">
        {article.cover_url && (
          <img src={article.cover_url} alt="" loading="lazy" className="size-full object-cover" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{label(article.category)}</Badge>
          {article.sponsored && <Badge variant="outline">Sponsored</Badge>}
        </div>
        <h3 className="mt-2 text-lg font-semibold leading-snug">{article.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
        <p className="mt-auto pt-3 text-xs text-muted-foreground">{formatDate(article.created_at)}</p>
      </div>
    </Link>
  );
}

export function VideoCard({ video, onPlay }: { video: Video; onPlay: (video: Video) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPlay(video)}
      className="hover-lift group flex flex-col overflow-hidden rounded-xl border bg-card text-left"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <img
          src={`https://i.ytimg.com/vi/${encodeURIComponent(video.youtube_id)}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-background/20">
          <span className="bg-brand-gradient flex size-14 items-center justify-center rounded-full text-primary-foreground shadow-glow transition-transform group-hover:scale-110">
            <Play className="size-6 fill-current" />
          </span>
        </span>
      </div>
      <div className="min-w-0 p-4">
        <Badge variant="secondary">{label(video.category)}</Badge>
        <h3 className="mt-2 line-clamp-2 font-semibold leading-snug">{video.title}</h3>
        {video.channel && <p className="mt-1 truncate text-sm text-muted-foreground">{video.channel}</p>}
      </div>
    </button>
  );
}

export function CategoryTabs({
  to,
  categories,
  active,
}: {
  to: "/games" | "/learn" | "/nature" | "/videos" | "/gallery";
  categories: readonly string[];
  active: string | undefined;
}) {
  const base = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";
  const on = "bg-brand-gradient border-transparent text-primary-foreground";
  const off = "bg-card text-muted-foreground hover:text-foreground";
  return (
    <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Categories">
      <Link to={to} search={{}} className={`${base} ${active ? off : on}`}>
        All
      </Link>
      {categories.map((cat) => (
        <Link key={cat} to={to} search={{ cat }} className={`${base} ${active === cat ? on : off}`}>
          {label(cat)}
        </Link>
      ))}
    </div>
  );
}

export function catSearch(search: Record<string, unknown>): { cat?: string } {
  const cat = search["cat"];
  return typeof cat === "string" && cat ? { cat } : {};
}
