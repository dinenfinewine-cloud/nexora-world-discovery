import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LegalPage } from "@/components/site/LegalPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: seo("Cookie Policy", "How NEXORA uses cookies and similar storage, and how to change your choices."),
  }),
  component: () => (
    <LegalPage
      title="Cookie Policy"
      intro="How NEXORA uses cookies and similar storage on your device."
      sections={[
        {
          heading: "Necessary",
          body: <p>Needed for the site to work: keeping you signed in, remembering your light or dark theme, your cookie choices and your best game scores. These are always on.</p>,
        },
        {
          heading: "Analytics",
          body: <p>We count visits without identifying you. If you accept analytics, we also measure clicks and other actions to improve the site.</p>,
        },
        {
          heading: "Advertising",
          body: <p>When advertising is enabled, partners such as Google may use cookies to show and measure ads. This only happens according to the choice you make.</p>,
        },
        {
          heading: "Changing your choice",
          body: (
            <>
              <p>You can review or change your choices at any time.</p>
              <Button variant="outline" onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}>
                Open cookie settings
              </Button>
            </>
          ),
        },
      ]}
    />
  ),
});
