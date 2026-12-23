export const SITE_NAME = "NEXORA";
export const TAGLINE = "Explore More. Learn More. Play More.";

/** Head tags for one page: a unique title and description plus their social twins. */
export function seo(title: string, description: string, type: "website" | "article" = "website") {
  const full = title === SITE_NAME ? `${SITE_NAME} — ${TAGLINE}` : `${title} | ${SITE_NAME}`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:site_name", content: SITE_NAME },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: full },
    { name: "twitter:description", content: description },
  ];
}

export const noindex = { name: "robots", content: "noindex" };
