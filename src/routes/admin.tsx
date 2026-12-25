import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

function AdminPage() {
  const [active, setActive] = useState("Dashboard");

  const sections = [
    "Dashboard",
    "Ads Management",
    "Affiliate Products",
    "Sponsored Posts",
    "Articles",
    "Games",
    "Quizzes",
  ];

  return (
    <main className="min-h-screen bg-slate-950 p-5 text-white">
      <h1 className="mb-2 text-3xl font-bold">NEXORA Admin</h1>
      <p className="mb-6 text-slate-400">Website Management Panel</p>

      <div className="grid gap-3 sm:grid-cols-2">
        {sections.map((section) => (
          <button
            key={section}
            onClick={() => setActive(section)}
            className="rounded-xl border border-slate-700 bg-slate-900 p-5 text-left hover:bg-slate-800"
          >
            {section}
          </button>
        ))}
      </div>

      <section className="mt-6 rounded-xl bg-slate-900 p-5">
        <h2 className="text-xl font-bold">{active}</h2>
        <p className="mt-2 text-slate-300">
          Welcome to NEXORA {active} management.
        </p>
      </section>
    </main>
  );
}
