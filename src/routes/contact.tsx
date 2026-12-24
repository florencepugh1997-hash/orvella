import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/PageHeader";
import { pageMeta } from "@/lib/seo";
import { org } from "@/lib/site-content";
import { submitContact } from "@/lib/contact.functions";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageMeta({
      title: "Contact Us: Orvella Cares",
      description:
        "Questions about a cause, donation, partnership or volunteering? Email hello@orvellacares.org, message us on WhatsApp, or send a message here.",
      path: "/contact",
    }),
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "saving") return;
    setState("saving");
    try {
      await submitContact({
        data: { name: name.trim(), email: email.trim(), message: message.trim() },
      });
      setState("done");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto grid max-w-5xl gap-8 px-6 py-16 md:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Contact</p>
          <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
            Talk to a human
          </h1>
          <p className="mt-4 text-muted-foreground">
            Questions about a cause, a donation, a partnership or volunteering? Write to us and a
            human will answer.
          </p>
          <dl className="mt-8 space-y-4 text-sm">
            <div>
              <dt className="font-semibold text-foreground">Email</dt>
              <dd>
                <a href={`mailto:${org.email}`} className="font-semibold text-primary hover:underline">
                  {org.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">WhatsApp</dt>
              <dd>
                <a
                  href={org.whatsapp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  {org.whatsapp.display}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Registered address</dt>
              <dd className="text-muted-foreground">{org.address}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border">
          {state === "done" ? (
            <div className="py-10 text-center">
              <p className="font-display text-xl font-bold text-primary">Message sent!</p>
              <p className="mt-2 text-muted-foreground">
                Thank you — your message is with the team and we will reply to your email soon.
              </p>
              <button
                type="button"
                onClick={() => setState("idle")}
                className="mt-5 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:border-foreground"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void submit(e)} className="space-y-4">
              <h2 className="font-display text-xl font-bold text-foreground">Send a message</h2>
              <label className="block text-sm font-semibold">
                Your name
                <input
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-input bg-background px-4 py-3"
                />
              </label>
              <label className="block text-sm font-semibold">
                Your email
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-input bg-background px-4 py-3"
                />
              </label>
              <label className="block text-sm font-semibold">
                Message
                <textarea
                  required
                  maxLength={2000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-input bg-background px-4 py-3"
                />
              </label>
              {state === "error" && (
                <p className="text-sm font-semibold text-destructive">
                  Something went wrong. Please try again or email us directly.
                </p>
              )}
              <button
                type="submit"
                disabled={state === "saving"}
                className="w-full rounded-full bg-primary py-4 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary-deep disabled:opacity-60"
              >
                {state === "saving" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}