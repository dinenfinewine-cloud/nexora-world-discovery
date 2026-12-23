import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/site/AdSlot";
import { ArticleCard, EmptyState, PageHero, SectionHeading } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { adsQuery, articlesQuery } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: seo(
      "Partners, Affiliate Links and Sponsored Content",
      "How NEXORA is funded: clearly labelled advertising, affiliate links and sponsored posts, and how to work with us.",
    ),
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(adsQuery), context.queryClient.ensureQueryData(articlesQuery)]),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: PartnersPage,
});

function PartnersPage() {
  const { data: ads } = useSuspenseQuery(adsQuery);
  const { data: articles } = useSuspenseQuery(articlesQuery);
  const affiliates = ads.filter((a) => a.kind === "affiliate");
  const sponsored = articles.filter((a) => a.sponsored);
  return (
    <>
      <PageHero eyebrow="Partners" title="How NEXORA is supported">
        NEXORA is free to use. Advertising, affiliate links and sponsored posts help cover its costs, and each one is
        always clearly labelled.
      </PageHero>
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10">
        <section>
          <SectionHeading title="Affiliate links" />
          <p className="mb-6 max-w-2xl text-muted-foreground">
            If you buy through an affiliate link, NEXORA may earn a commission at no extra cost to you.
          </p>
          {affiliates.length === 0 ? (
            <EmptyState>There are no affiliate partners at the moment.</EmptyState>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {affiliates.map((ad) => (
                <PromoCard key={ad.id} ad={ad} />
              ))}
            </div>
          )}
        </section>
        <section>
          <SectionHeading title="Sponsored posts" />
          {sponsored.length === 0 ? (
            <EmptyState>There are no sponsored posts at the moment.</EmptyState>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sponsored.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          )}
        </section>
        <section className="grid items-center gap-4 rounded-xl border bg-card p-6 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 className="text-xl font-semibold">Advertise or partner with NEXORA</h2>
            <p className="text-muted-foreground">Tell us about your product, game or idea.</p>
          </div>
          <Button asChild className="bg-brand-gradient text-primary-foreground">
            <Link to="/contact">Get in touch</Link>
          </Button>
        </section>
      </div>
    </>
  );
}
