import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/components/site/AdSlot";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { articleQuery, formatDate, label, safeUrl } from "@/lib/content";
import { noindex, seo } from "@/lib/seo";

export const Route = createFileRoute("/articles/$slug")({
  loader: async ({ context, params }) => {
    const article = await context.queryClient.ensureQueryData(articleQuery(params.slug));
    if (!article) throw notFound();
    return { title: article.title, excerpt: article.excerpt };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo(loaderData.title, loaderData.excerpt || `${loaderData.title} on NEXORA.`, "article")
      : [...seo("Article", "Educational articles on NEXORA."), noindex],
  }),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: article } = useSuspenseQuery(articleQuery(slug));
  if (!article) return <RouteNotFound />;
  const back = article.zone === "nature" ? "/nature" : "/learn";
  const sponsorUrl = safeUrl(article.sponsor_url);
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Link to={back} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {article.zone === "nature" ? "Nature World" : "Learning Zone"}
      </Link>
      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{label(article.category)}</Badge>
          {article.sponsored && <Badge variant="outline">Sponsored</Badge>}
          <span className="text-sm text-muted-foreground">{formatDate(article.created_at)}</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-5xl">{article.title}</h1>
        {article.excerpt && <p className="mt-4 text-lg text-muted-foreground">{article.excerpt}</p>}
        {article.sponsored && (
          <p className="mt-4 rounded-lg border bg-muted p-3 text-sm">
            Sponsored content{article.sponsor_name ? ` — in partnership with ${article.sponsor_name}` : ""}.
            {sponsorUrl && (
              <>
                {" "}
                <a href={sponsorUrl} target="_blank" rel="sponsored nofollow noopener noreferrer" className="underline">
                  Visit sponsor
                </a>
              </>
            )}
          </p>
        )}
      </header>
      {article.cover_url && (
        <img
          src={article.cover_url}
          alt=""
          fetchPriority="high"
          className="mt-8 aspect-video w-full rounded-2xl border object-cover"
        />
      )}
      <div className="mt-8 space-y-5 text-lg leading-relaxed">
        {article.body.split(/\n{2,}/).map((block, i) =>
          block.startsWith("## ") ? (
            <h2 key={i} className="pt-4 text-2xl font-bold">
              {block.slice(3)}
            </h2>
          ) : (
            <p key={i} className="whitespace-pre-line text-foreground/90">
              {block}
            </p>
          ),
        )}
      </div>
      <div className="mt-12">
        <AdSlot placement="content" />
      </div>
    </article>
  );
}
