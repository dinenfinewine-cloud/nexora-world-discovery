import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CategoryTabs, catSearch, EmptyState, PageHero, VideoCard } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { VideoDialog } from "@/components/site/VideoDialog";
import { VIDEO_CATEGORIES, videosQuery, type Video } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/videos")({
  validateSearch: catSearch,
  head: () => ({
    meta: seo(
      "Video Zone — Educational, Gaming and Entertainment Videos",
      "Watch hand-picked educational, gaming and entertainment videos from their official channels in the NEXORA Video Zone.",
    ),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(videosQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: VideosPage,
});

function VideosPage() {
  const { cat } = Route.useSearch();
  const { data } = useSuspenseQuery(videosQuery);
  const [playing, setPlaying] = useState<Video | null>(null);
  const videos = cat ? data.filter((v) => v.category === cat) : data;
  return (
    <>
      <PageHero eyebrow="Video Zone" title="Watch, learn and enjoy">
        Videos from their official YouTube channels, grouped by topic.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <CategoryTabs to="/videos" categories={VIDEO_CATEGORIES} active={cat} />
        {videos.length === 0 ? (
          <EmptyState>No videos in this category yet.</EmptyState>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} onPlay={setPlaying} />
            ))}
          </div>
        )}
      </div>
      <VideoDialog video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
