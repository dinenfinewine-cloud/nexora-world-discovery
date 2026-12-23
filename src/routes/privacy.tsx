import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: seo("Privacy Policy", "What information NEXORA collects, why it is collected and the choices you have."),
  }),
  component: () => (
    <LegalPage
      title="Privacy Policy"
      intro="What NEXORA collects, why, and the choices you have."
      sections={[
        {
          heading: "Information you give us",
          body: (
            <>
              <p>
                When you create an account we store your email address and the profile details you choose to add, such
                as a display name, a short bio and an avatar. Passwords are never stored in readable form.
              </p>
              <p>When you use the contact form we store your name, email address and message so we can reply.</p>
            </>
          ),
        },
        {
          heading: "Information collected automatically",
          body: (
            <>
              <p>
                We count page visits and views or clicks on advertisements without identifying you: only the page
                address or the advertisement is recorded.
              </p>
              <p>
                With your permission, additional analytics measure clicks and other actions. Game scores and your theme
                choice are stored only on your own device.
              </p>
            </>
          ),
        },
        {
          heading: "Advertising and third parties",
          body: (
            <>
              <p>
                NEXORA may show advertising, including through Google AdSense once it is enabled. Advertising partners
                may use cookies to show and measure ads, subject to the choice you make in Cookie settings.
              </p>
              <p>
                Videos are played from YouTube in privacy-enhanced mode, and embedded games may be hosted by other
                websites. Those services have their own privacy policies.
              </p>
            </>
          ),
        },
        {
          heading: "Your choices",
          body: (
            <p>
              You can change your cookie choices at any time from the Cookie settings link in the footer, edit your
              profile from your account, and ask us to delete your account or your contact messages.
            </p>
          ),
        },
        {
          heading: "Children",
          body: <p>If you are under the age required to consent in your country, ask a parent or guardian before creating an account.</p>,
        },
      ]}
    />
  ),
});
