import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { adsQuery, safeUrl, settingsQuery, type Ad } from "@/lib/content";

const seen = new Set<string>();

function track(adId: string, event: "impression" | "click") {
  void supabase.from("ad_events").insert({ ad_id: adId, event });
}

function loadAdSense(client: string) {
  if (document.querySelector("script[data-nexora-adsense]")) return;
  const script = document.createElement("script");
  script.defer = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
  script.crossOrigin = "anonymous";
  script.dataset["nexoraAdsense"] = "1";
  document.head.appendChild(script);
}

function AdSenseUnit({ client, slot }: { client: string; slot: string }) {
  const pushed = useRef(false);
  useEffect(() => {
    loadAdSense(client);
    if (pushed.current) return;
    pushed.current = true;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle ?? []).push({});
    } catch {
      /* the ad script decides whether a unit fills */
    }
  }, [client]);
  return (
    <ins
      className="adsbygoogle block"
      style={{ display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

export function PromoCard({ ad }: { ad: Ad }) {
  const url = safeUrl(ad.link_url);
  useEffect(() => {
    if (seen.has(ad.id)) return;
    seen.add(ad.id);
    track(ad.id, "impression");
  }, [ad.id]);
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="sponsored nofollow noopener noreferrer"
      onClick={() => track(ad.id, "click")}
      className="hover-lift grid overflow-hidden rounded-xl border bg-card sm:grid-cols-[minmax(0,220px)_1fr]"
    >
      {ad.image_url && <img src={ad.image_url} alt="" loading="lazy" className="h-40 w-full object-cover sm:h-full" />}
      <div className="min-w-0 p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {ad.kind === "affiliate" ? "Affiliate link" : "Advertisement"}
        </p>
        <p className="mt-2 font-display text-lg font-semibold">{ad.title || ad.name}</p>
        {ad.description && <p className="mt-1 text-sm text-muted-foreground">{ad.description}</p>}
      </div>
    </a>
  );
}

/** Renders the ads an admin enabled for this spot, and nothing at all when there are none. */
export function AdSlot({ placement }: { placement: string }) {
  const { data: ads } = useQuery(adsQuery);
  const { data: settings } = useQuery(settingsQuery);
  const client = settings?.["adsense_client_id"]?.trim() ?? "";
  const items = (ads ?? []).filter((ad) => ad.placement === placement && ad.kind !== "affiliate");
  const visible = items.filter((ad) =>
    ad.kind === "adsense" ? Boolean(client && ad.adsense_slot) : Boolean(safeUrl(ad.link_url)),
  );
  if (visible.length === 0) return null;
  return (
    <aside aria-label="Advertisement" className="space-y-4">
      {visible.map((ad) =>
        ad.kind === "adsense" && ad.adsense_slot ? (
          <div key={ad.id} className="overflow-hidden rounded-xl border bg-card p-2">
            <p className="px-2 pb-1 text-xs uppercase tracking-widest text-muted-foreground">Advertisement</p>
            <AdSenseUnit client={client} slot={ad.adsense_slot} />
          </div>
        ) : (
          <PromoCard key={ad.id} ad={ad} />
        ),
      )}
    </aside>
  );
}
