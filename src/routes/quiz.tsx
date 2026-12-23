import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState, PageHero } from "@/components/site/Cards";
import { RouteError, RouteNotFound } from "@/components/site/RouteFallbacks";
import { label, quizQuery, type QuizQuestion } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: seo(
      "Knowledge Quiz — Science, Space, Technology and Nature",
      "Test your knowledge with free NEXORA quizzes on science, space, technology and nature, with an explanation after every answer.",
    ),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(quizQuery),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: QuizPage,
});

export function scoreQuiz(questions: Pick<QuizQuestion, "correct_index">[], answers: number[]): number {
  return questions.reduce((sum, q, i) => sum + (answers[i] === q.correct_index ? 1 : 0), 0);
}

function QuizPage() {
  const { data } = useSuspenseQuery(quizQuery);
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const categories = [...new Set(data.map((q) => q.category))];

  function start(category: string | null) {
    const pool = (category ? data.filter((q) => q.category === category) : [...data])
      .map((q) => ({ q, r: Math.random() }))
      .sort((a, b) => a.r - b.r)
      .map((x) => x.q)
      .slice(0, 10);
    setQuestions(pool);
    setAnswers([]);
  }

  const current = questions?.[Math.min(answers.length, (questions.length || 1) - 1)];
  const index = answers.length;
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <>
      <PageHero eyebrow="Knowledge Quiz" title="How much do you know?">
        Choose a topic. You get an explanation after each answer.
      </PageHero>
      <div className="mx-auto max-w-2xl px-4 py-10">
        {data.length === 0 ? (
          <EmptyState>No quiz questions yet.</EmptyState>
        ) : !questions ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="lg" className="bg-brand-gradient h-14 text-primary-foreground" onClick={() => start(null)}>
              Mixed quiz
            </Button>
            {categories.map((c) => (
              <Button key={c} size="lg" variant="outline" className="h-14" onClick={() => start(c)}>
                {label(c)}
              </Button>
            ))}
          </div>
        ) : index >= questions.length ? (
          <div className="rounded-2xl border bg-card p-8 text-center">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Your result</p>
            <p className="mt-2 font-display text-6xl font-bold text-gradient">
              {scoreQuiz(questions, answers)} / {questions.length}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={() => setQuestions(null)}>Try another quiz</Button>
              <Button asChild variant="outline">
                <Link to="/learn">Read articles</Link>
              </Button>
            </div>
          </div>
        ) : current ? (
          <div className="rounded-2xl border bg-card p-6">
            <Progress value={(index / questions.length) * 100} aria-label="Quiz progress" />
            <p className="mt-4 text-sm text-muted-foreground">
              Question {index + 1} of {questions.length} · {label(current.category)}
            </p>
            <h2 className="mt-2 text-xl font-semibold sm:text-2xl">{current.question}</h2>
            <div className="mt-5 grid gap-3">
              {current.options.map((option, i) => {
                const state =
                  picked === null ? "" : i === current.correct_index ? "border-primary bg-accent" : i === picked ? "border-destructive" : "opacity-60";
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => setPicked(i)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left font-medium transition-colors enabled:hover:border-primary ${state}`}
                  >
                    <span>{option}</span>
                    {picked !== null && i === current.correct_index && <CheckCircle2 className="size-5 shrink-0 text-primary" />}
                    {picked === i && i !== current.correct_index && <XCircle className="size-5 shrink-0 text-destructive" />}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <div className="mt-5" aria-live="polite">
                <p className="font-semibold">{picked === current.correct_index ? "Correct!" : "Not quite."}</p>
                {current.explanation && <p className="mt-1 text-muted-foreground">{current.explanation}</p>}
                <Button
                  className="mt-4"
                  onClick={() => {
                    setAnswers((a) => [...a, picked]);
                    setPicked(null);
                  }}
                >
                  {index + 1 === questions.length ? "See result" : "Next question"}
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </>
  );
}
