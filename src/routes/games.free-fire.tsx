import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/Cards";
import { AdSlot } from "@/components/site/AdSlot";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/games/free-fire")({
  head: () => ({
    meta: seo(
      "Free Fire Guide — Characters, Maps & Tips",
      "Learn about Garena Free Fire, characters, maps, game modes and beginner tips on NEXORA."
    ),
  }),
  component: FreeFirePage,
});

function FreeFirePage() {
  return (
    <>
      <PageHero eyebrow="Battle Royale Guide" title="Garena Free Fire">
        Explore the game, learn its features and improve your skills with this beginner-friendly guide.
      </PageHero>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
        <section>
          <h2 className="text-2xl font-bold">About Free Fire</h2>
          <p className="mt-3 text-muted-foreground">
            Garena Free Fire is a battle royale game where players compete to
            survive. Players explore the map, collect equipment and use strategy
            to become the last survivor.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Characters and Abilities</h2>
          <p className="mt-3 text-muted-foreground">
            Characters have different abilities. Choose a character that suits
            your playing style and build a useful team combination.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Weapons and Equipment</h2>
          <p className="mt-3 text-muted-foreground">
            Learn the strengths of different weapon types, carry useful supplies
            and practise aiming before entering competitive matches.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Maps and Game Modes</h2>
          <p className="mt-3 text-muted-foreground">
            Explore different maps, understand safe zones and select a game mode
            that matches your experience.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Beginner Tips</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground">
            <li>Practise movement and aiming regularly.</li>
            <li>Stay aware of the safe zone.</li>
            <li>Use cover when moving across open areas.</li>
            <li>Communicate with your squad.</li>
            <li>Choose equipment that suits your strategy.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Official Website</h2>
          <p className="mt-3 text-muted-foreground">
            Visit the official Garena website for game information and updates.
          </p>
          <a
            href="https://ff.garena.com/"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-primary underline"
          >
            Garena Free Fire Official Website
          </a>
        </section>

        <p className="text-sm text-muted-foreground">
          NEXORA is an independent fan information page and is not affiliated
          with or endorsed by Garena.
        </p>

        <AdSlot placement="games" />
      </main>
    </>
  );
}
