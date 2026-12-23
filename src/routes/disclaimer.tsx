import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({
    meta: seo("Disclaimer", "Important notes about the educational content, external links and advertising on NEXORA."),
  }),
  component: () => (
    <LegalPage
      title="Disclaimer"
      intro="Important notes about the content on NEXORA."
      sections={[
        {
          heading: "Educational content",
          body: <p>Articles and quizzes are for general information and education. We work to keep them accurate, but they are not professional advice and may not reflect the latest research.</p>,
        },
        {
          heading: "External content",
          body: <p>Videos are embedded from their official YouTube channels, and some games may be hosted by other websites. NEXORA does not control that content and is not responsible for it.</p>,
        },
        {
          heading: "Advertising and affiliate disclosure",
          body: <p>NEXORA may earn money from advertisements, affiliate links and sponsored posts. If you buy through an affiliate link, we may earn a commission at no extra cost to you. Sponsored content is always labelled.</p>,
        },
        {
          heading: "Images",
          body: <p>Some images on this site are illustrations created for NEXORA rather than photographs, and are credited as such in the gallery.</p>,
        },
      ]}
    />
  ),
});
