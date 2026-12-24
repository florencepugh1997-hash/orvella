import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2, Mail } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { subscribeNewsletter } from "@/lib/newsletter.functions";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/newsletter")({
  head: () =>
    pageMeta({
      title: "Newsletter: Get a Photo of What Your Gift Did | Orvella Cares",
      description:
        "Join the Orvella Cares update list. Once a month: what your gift bought, the communities it reached, and the photo proof behind the numbers.",
      path: "/newsletter",
    }),
  component: NewsletterPage,
});

function NewsletterPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || state === "saving") return;
    setState("saving");
    try {
      await subscribeNewsletter({ data: { email: email.trim() } });
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Newsletter</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          Get a photo of what your gift did
        </h1>

        <div className="mt-8 space-y-6">
          <p className="text-lg text-muted-foreground">
            Join our update list: every month we send one short email about what your money did, who
            it reached, and what it changed. No campaigns, no guilt, no daily nudges. Just real
            updates and photo proof from the ground.
          </p>

          <div className="rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border">
            <div className="flex items-center gap-3">
              <Mail className="h-6 w-6 text-primary" />
              <h2 className="font-display text-xl font-bold text-foreground">Join the list</h2>
            </div>
            <p className="mt-3 text-muted-foreground">
              Enter your email below and we will send you the monthly update. No spam, no selling of
              your address, and you can unsubscribe at any time.
            </p>
            {state === "done" ? (
              <p className="mt-5 font-semibold text-primary">
                Thank you! You are on the list. Watch your inbox for the next monthly update.
              </p>
            ) : (
              <form onSubmit={(e) => void submit(e)} className="mt-5">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (state === "error") setState("idle");
                    }}
                    placeholder="Your email address"
                    aria-label="Email address"
                    className="w-full flex-1 rounded-lg border border-input bg-background px-4 py-3 text-foreground outline-none transition focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={state === "saving"}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary-deep disabled:opacity-60"
                  >
                    {state === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
                    Subscribe
                  </button>
                </div>
                {state === "error" && (
                  <p className="mt-3 text-sm font-semibold text-destructive">
                    Something went wrong. Please try again.
                  </p>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  We never sell or share your email address. You can unsubscribe at any time.
                </p>
              </form>
            )}
          </div>

          <div className="rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border">
            <h2 className="font-display text-xl font-bold text-foreground">What you will receive</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-primary">✓</span>
                How much was raised for each cause last month
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-primary">✓</span>
                What it bought and where it went
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-primary">✓</span>
                Stories from the communities you support
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-primary">✓</span>
                Urgent needs when a cause is close to a goal
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 text-primary">✓</span>
                Volunteer opportunities when we need extra hands
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-accent p-8 shadow-sm ring-1 ring-border">
            <h2 className="font-display text-xl font-bold text-foreground">Read more</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Prefer to read now? Our blog has long-form stories and receipts from the field.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/blog"
                className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
              >
                Read the blog
              </Link>
              <Link
                to="/donate"
                search={{}}
                className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
              >
                Give what you can
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}