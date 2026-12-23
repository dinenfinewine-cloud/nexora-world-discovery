import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AdSlot } from "@/components/site/AdSlot";
import { ArticleCard, CategoryTabs, catSearch, EmptyState, PageHero } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { articlesQuery, LEARN_CATEGORIES } from "@/lib/content";
import { seo } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/learn")({
  validateSearch: catSearch,
  head: () => ({
    meta: seo("Learning Zone — Science, Technology and Space", "Clear, short educational articles on science, technology, space and surprising facts, plus knowledge quizzes, on NEXORA."),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(articlesQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ZonePage,
});

function ZonePage() {
  const { cat } = Route.useSearch();
  const { data } = useSuspenseQuery(articlesQuery);
  const zone = data.filter((a) => a.zone === "learning");
  const articles = cat ? zone.filter((a) => a.category === cat) : zone;
  return (
    <>
      <PageHero eyebrow="Learning Zone" title="Understand how the world works">
        Short, clear articles on science, technology, space and facts worth knowing.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <CategoryTabs to="/learn" categories={LEARN_CATEGORIES} active={cat} />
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
            <h2 className="text-xl font-semibold">Ready to test yourself?</h2>
            <p className="text-muted-foreground">Take a knowledge quiz on science, space, technology and nature.</p>
          </div>
          <Button asChild className="bg-brand-gradient text-primary-foreground">
            <Link to="/quiz">Start a quiz</Link>
          </Button>
        </div>
        <div className="mt-10">
          <AdSlot placement="content" />
        </div>
      </div>
    </>
  );
}
