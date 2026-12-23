import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CategoryTabs, catSearch, EmptyState, PageHero } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { label, PHOTO_CATEGORIES, photosQuery, type Photo } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/gallery")({
  validateSearch: catSearch,
  head: () => ({
    meta: seo(
      "Photo Gallery — Nature, Wildlife and Space Images",
      "Browse the NEXORA photo gallery: animals, birds, forests, oceans, landscapes and space, organised by category.",
    ),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(photosQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: GalleryPage,
});

function GalleryPage() {
  const { cat } = Route.useSearch();
  const { data } = useSuspenseQuery(photosQuery);
  const [open, setOpen] = useState<Photo | null>(null);
  const categories = [...new Set([...PHOTO_CATEGORIES, ...data.map((p) => p.category)])];
  const photos = cat ? data.filter((p) => p.category === cat) : data;
  return (
    <>
      <PageHero eyebrow="Photo Gallery" title="A closer look at our world">
        Tap any image to view it larger.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <CategoryTabs to="/gallery" categories={categories} active={cat} />
        {photos.length === 0 ? (
          <EmptyState>No photos in this category yet.</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {photos.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setOpen(p)}
                className="hover-lift group relative overflow-hidden rounded-xl border text-left"
              >
                <img src={p.image_url} alt={p.title} loading="lazy" className="aspect-4/3 size-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/90 to-transparent p-3 pt-8 text-sm font-medium">
                  {p.title}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-4xl gap-3 p-4">
          {open && (
            <>
              <DialogTitle className="pr-8">{open.title}</DialogTitle>
              <DialogDescription>
                {label(open.category)}
                {open.credit ? ` · ${open.credit}` : ""}
              </DialogDescription>
              <img src={open.image_url} alt={open.title} className="max-h-[70vh] w-full rounded-lg object-contain" />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
