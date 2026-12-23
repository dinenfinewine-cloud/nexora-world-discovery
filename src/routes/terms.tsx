import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: seo("Terms and Conditions", "The rules for using NEXORA, its games, articles, videos and accounts."),
  }),
  component: () => (
    <LegalPage
      title="Terms and Conditions"
      intro="The rules for using NEXORA."
      sections={[
        { heading: "Using NEXORA", body: <p>By using this website you agree to these terms. If you do not agree, please do not use the site.</p> },
        {
          heading: "Accounts",
          body: <p>You are responsible for keeping your password private and for activity on your account. Provide a real email address so you can confirm your account and reset your password.</p>,
        },
        {
          heading: "Acceptable use",
          body: <p>Do not misuse the site: no attempts to break, overload or gain unauthorised access to it, and no unlawful, abusive or misleading messages through the contact form.</p>,
        },
        {
          heading: "Content",
          body: <p>Articles, built-in games and images on NEXORA may not be copied or republished without permission. Embedded videos and third-party games remain the property of their owners.</p>,
        },
        {
          heading: "Advertising and links",
          body: <p>The site may contain advertisements, affiliate links and sponsored posts, which are labelled. NEXORA is not responsible for the content of external websites.</p>,
        },
        {
          heading: "Changes and availability",
          body: <p>The site is provided as it is, without guarantees of uninterrupted availability. These terms may be updated; the current version is always on this page.</p>,
        },
      ]}
    />
  ),
});
