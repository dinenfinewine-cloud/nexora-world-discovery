import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Gamepad2, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/Cards";
import { settingsQuery } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: seo(
      "About NEXORA and Its Owner, Deepak",
      "NEXORA is a gaming, learning and nature platform created and run by Deepak. Learn what it offers and who is behind it.",
    ),
  }),
  component: AboutPage,
});

const PILLARS = [
  { Icon: Gamepad2, title: "Play", text: "Browser games that start instantly on phones, tablets and computers." },
  { Icon: BookOpen, title: "Learn", text: "Short, clear articles and quizzes on science, technology and space." },
  { Icon: Leaf, title: "Explore", text: "Animals, birds, forests and oceans, in words, photos and videos." },
];

function AboutPage() {
  const { data: settings } = useQuery(settingsQuery);
  const bio = settings?.["owner_bio"]?.trim();
  return (
    <>
      <PageHero eyebrow="About" title="About NEXORA">
        Explore More. Learn More. Play More.
      </PageHero>
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-10">
        <section className="space-y-4 text-lg leading-relaxed">
          <p>
            NEXORA brings games, knowledge and nature together in one place. You can play a quick game, read about how
            the world works, test yourself with a quiz, watch a video or browse photos, all without installing
            anything.
          </p>
          <p className="text-muted-foreground">
            The site is free to use. Where advertising, affiliate links or sponsored posts appear, they are labelled so
            you always know what you are looking at.
          </p>
        </section>
        <section className="grid gap-4 sm:grid-cols-3">
          {PILLARS.map(({ Icon, title, text }) => (
            <div key={title} className="rounded-xl border bg-card p-5">
              <span className="bg-brand-gradient flex size-11 items-center justify-center rounded-xl text-primary-foreground">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>
        <section className="rounded-2xl border bg-card p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">The owner</p>
          <h2 className="mt-2 text-2xl font-bold">Deepak</h2>
          <p className="mt-3 whitespace-pre-line text-muted-foreground">
            {bio || "NEXORA is created, owned and run by Deepak."}
          </p>
          <Button asChild className="mt-5">
            <Link to="/contact">Contact Deepak</Link>
          </Button>
        </section>
      </div>
    </>
  );
}
