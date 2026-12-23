import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { settingsQuery } from "@/lib/content";
import { PageHero } from "./Cards";

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) {
  const { data: settings } = useQuery(settingsQuery);
  const email = settings?.["contact_email"]?.trim();
  return (
    <>
      <PageHero eyebrow="Legal" title={title}>
        {intro}
      </PageHero>
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 leading-relaxed">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-xl font-semibold">{s.heading}</h2>
            <div className="mt-2 space-y-3 text-muted-foreground">{s.body}</div>
          </section>
        ))}
        <section>
          <h2 className="text-xl font-semibold">Contact</h2>
          <p className="mt-2 text-muted-foreground">
            NEXORA is owned and operated by Deepak. For any question about this page, use the{" "}
            <Link to="/contact" className="underline underline-offset-4">
              contact form
            </Link>
            {email ? (
              <>
                {" "}
                or write to{" "}
                <a href={`mailto:${email}`} className="underline underline-offset-4">
                  {email}
                </a>
              </>
            ) : null}
            .
          </p>
        </section>
        <p className="text-sm text-muted-foreground">
          This page is a general template and is not legal advice. Review it for the laws that apply to you.
        </p>
      </div>
    </>
  );
}
