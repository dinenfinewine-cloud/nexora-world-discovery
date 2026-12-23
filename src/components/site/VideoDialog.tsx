import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Video } from "@/lib/content";

export function VideoDialog({ video, onClose }: { video: Video | null; onClose: () => void }) {
  return (
    <Dialog open={video !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl gap-3 p-4">
        {video && (
          <>
            <DialogTitle className="pr-8 text-base leading-snug">{video.title}</DialogTitle>
            <DialogDescription className="sr-only">Video player</DialogDescription>
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
              <iframe
                className="size-full"
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtube_id)}?autoplay=1&rel=0`}
                title={video.title}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
            {video.description && <p className="text-sm text-muted-foreground">{video.description}</p>}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
