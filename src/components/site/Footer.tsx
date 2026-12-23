import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Facebook, Instagram, Mail, Twitter, Youtube } from "lucide-react";
import { safeUrl, settingsQuery } from "@/lib/content";
import { TAGLINE } from "@/lib/seo";
import { Logo } from "./Logo";
import { AdSlot } from "./AdSlot";

const GROUPS = [
  {
    title: "Explore",
    links: [
      { to: "/games", label: "Gaming Zone" },
      { to: "/learn", label: "Learning Zone" },
      { to: "/nature", label: "Nature World" },
      { to: "/videos", label: "Video Zone" },
      { to: "/gallery", label: "Photo Gallery" },
      { to: "/quiz", label: "Knowledge Quiz" },
    ],
  },
  {
    title: "NEXORA",
    links: [
      { to: "/about", label: "About" },
      { to: "/contact", label: "Contact" },
      { to: "/partners", label: "Partners & sponsors" },
      { to: "/search", label: "Search" },
      { to: "/auth", label: "Sign in" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/privacy", label: "Privacy Policy" },
      { to: "/terms", label: "Terms and Conditions" },
      { to: "/disclaimer", label: "Disclaimer" },
      { to: "/cookies", label: "Cookie Policy" },
    ],
  },
] as const;

export function Footer() {
  const { data: settings } = useQuery(settingsQuery);
  const email = settings?.["contact_email"]?.trim();
  const socials = [
    { key: "social_youtube", label: "YouTube", Icon: Youtube },
    { key: "social_instagram", label: "Instagram", Icon: Instagram },
    { key: "social_x", label: "X", Icon: Twitter },
    { key: "social_facebook", label: "Facebook", Icon: Facebook },
  ].flatMap((s) => {
    const url = safeUrl(settings?.[s.key]);
    return url ? [{ ...s, url }] : [];
  });

  return (
    <footer className="mt-20 border-t bg-card/50">
      <div className="mx-auto max-w-7xl px-4 pt-8">
        <AdSlot placement="footer" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{TAGLINE}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {email && (
              <a
                href={`mailto:${email}`}
                aria-label="Email NEXORA"
                className="inline-flex size-10 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              >
                <Mail className="size-4" />
              </a>
            )}
            {socials.map(({ key, label, Icon, url }) => (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`NEXORA on ${label}`}
                className="inline-flex size-10 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-foreground">{group.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {group.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getUTCFullYear()} NEXORA. All rights reserved.</p>
          <button
            type="button"
            className="underline-offset-4 hover:text-foreground hover:underline"
            onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}
          >
            Cookie settings
          </button>
        </div>
      </div>
    </footer>
  );
}
