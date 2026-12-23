import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AdSlot } from "@/components/site/AdSlot";
import { ArticleCard, CategoryTabs, catSearch, EmptyState, PageHero } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { articlesQuery, NATURE_CATEGORIES } from "@/lib/content";
import { seo } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/nature")({
  validateSearch: catSearch,
  head: () => ({
    meta: seo("Nature World — Animals, Birds, Forests and Oceans", "Explore animals, birds, forests, oceans and practical environmental information in NEXORA Nature World."),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(articlesQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ZonePage,
});

function ZonePage() {
  const { cat } = Route.useSearch();
  const { data } = useSuspenseQuery(articlesQuery);
  const zone = data.filter((a) => a.zone === "nature");
  const articles = cat ? zone.filter((a) => a.category === cat) : zone;
  return (
    <>
      <PageHero eyebrow="Nature World" title="Discover the living planet">
        Animals, birds, forests, oceans and what we can do to protect them.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <CategoryTabs to="/nature" categories={NATURE_CATEGORIES} active={cat} />
        {articles.length === 0 ? (
          <EmptyState>No articles in this category yet.</EmptyState>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
        <div className="mt-10 grid items-center gap-4 rounded-xl border bg-card p-6 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 className="text-xl font-semibold">Nature in pictures</h2>
            <p className="text-muted-foreground">Browse the photo gallery for animals, forests, oceans and more.</p>
          </div>
          <Button asChild className="bg-brand-gradient text-primary-foreground">
            <Link to="/gallery">Open the gallery</Link>
          </Button>
        </div>
        <div className="mt-10">
          <AdSlot placement="content" />
        </div>
      </div>
    </>
  );
}
