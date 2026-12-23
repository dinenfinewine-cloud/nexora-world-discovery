import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHero } from "@/components/site/Cards";
import { contactSchema } from "@/lib/contact";
import { sendContactMessage } from "@/lib/contact.functions";
import { settingsQuery } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: seo(
      "Contact NEXORA",
      "Send a message to NEXORA and its owner Deepak: questions, feedback, game suggestions, advertising and partnerships.",
    ),
  }),
  component: ContactPage,
});

const EMPTY = { name: "", email: "", subject: "", message: "", website: "" };

function ContactPage() {
  const { data: settings } = useQuery(settingsQuery);
  const email = settings?.["contact_email"]?.trim();
  const send = useServerFn(sendContactMessage);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (res) => {
      if (res.ok) {
        setSent(true);
        setForm(EMPTY);
      } else toast.error("Your message could not be sent. Please try again.");
    },
    onError: () => toast.error("Your message could not be sent. Please try again."),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  }

  const field = (key: keyof typeof EMPTY) => ({
    id: `contact-${key}`,
    value: form[key],
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `contact-${key}-error` : undefined,
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });
  const error = (key: string) =>
    errors[key] ? (
      <p id={`contact-${key}-error`} className="text-sm text-destructive">
        {errors[key]}
      </p>
    ) : null;

  return (
    <>
      <PageHero eyebrow="Contact" title="Get in touch">
        Questions, feedback, game ideas or partnership requests are all welcome.
      </PageHero>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        {sent ? (
          <div className="rounded-2xl border bg-card p-8 text-center" role="status">
            <CheckCircle2 className="mx-auto size-12 text-primary" />
            <h2 className="mt-4 text-2xl font-bold">Message received</h2>
            <p className="mt-2 text-muted-foreground">Thank you. Your message has been saved for Deepak.</p>
            <Button className="mt-6" variant="outline" onClick={() => setSent(false)}>
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-5 rounded-2xl border bg-card p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input {...field("name")} autoComplete="name" maxLength={100} required />
                {error("name")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input {...field("email")} type="email" autoComplete="email" maxLength={255} required />
                {error("email")}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-subject">Subject (optional)</Label>
              <Input {...field("subject")} maxLength={150} />
              {error("subject")}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea {...field("message")} rows={6} maxLength={2000} required />
              {error("message")}
            </div>
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
              />
            </div>
            <Button type="submit" disabled={mutation.isPending} className="bg-brand-gradient w-full text-primary-foreground sm:w-auto">
              {mutation.isPending ? "Sending…" : "Send message"}
            </Button>
          </form>
        )}
        <aside className="space-y-4">
          {email && (
            <div className="rounded-2xl border bg-card p-6">
              <Mail className="size-6 text-primary" />
              <h2 className="mt-3 font-semibold">Email</h2>
              <a href={`mailto:${email}`} className="mt-1 block break-all text-muted-foreground underline-offset-4 hover:underline">
                {email}
              </a>
            </div>
          )}
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold">Owner</h2>
            <p className="mt-1 text-muted-foreground">NEXORA is owned and run by Deepak.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
