import { createFileRoute, Link } from "@tanstack/react-router";
import { PageBody, PageHeader } from "@/components/PageHeader";
import { Mail } from "lucide-react";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title: "Newsletter: Orvella Cares" },
      { name: "description", content: "Join the Orvella Cares newsletter. Monthly updates on what your gifts bought, the communities they reached, and the stories behind the numbers." },
    ],
  }),
  component: NewsletterPage,
});

function NewsletterPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <PageBody eyebrow="Newsletter" title="Stay close to the change">
        <div className="mt-8 max-w-2xl">
          <p className="text-lg text-muted-foreground">
            Every month we send one short email about what your money did, who it reached, and what it changed. No campaigns, no guilt, no daily nudges—just real updates from the ground.
          </p>

          <div className="mt-8 rounded-[2rem] bg-card p-8 shadow-sm ring-1 ring-border">
            <h2 className="font-display text-xl font-bold text-primary-deep">What you will receive</h2>
            <ul className="mt-4 space-y-3 text-muted-foreground text-sm leading-relaxed">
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

          <div className="mt-6 rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
            <h3 className="font-display text-xl font-bold text-primary-deep">Stay in touch</h3>
            <p className="mt-2 text-muted-foreground">
              Enter your email below and we will send you the monthly update. No spam, no selling of your address, and you can unsubscribe at any time.
            </p>
            <form
              className="mx-auto mt-4 flex max-w-md flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="Your email address"
                  className="w-full rounded-lg border border-input bg-background px-4 py-3 outline-none focus:ring-2 ring-primary/50"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary-deep"
                >
                  Subscribe
                </button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                We never sell or share your email address. You can unsubscribe at any time.
              </p>
            </form>
          </div>

          <div className="mt-8 rounded-lg bg-accent p-8 shadow-sm ring-1 ring-border">
            <h2 className="font-display text-xl font-bold text-primary-deep">Browse past updates</h2>
            <p className="mt-2 text-sm text-muted-foreground">Read past newsletters to see what your gifts have accomplished.</p>
            <div className="mt-4 grid gap-3">
              <Link
                to="/donate"
                search={{ cause: "education" }}
                className="rounded-full bg-card p-4 hover:bg-secondary hover:border-border transition"
              >
                Education for All
              </Link>
              <Link
                to="/donate"
                search={{ cause: "clean-water" }}
                className="rounded-full bg-card p-4 hover:bg-secondary hover:border-border transition"
              >
                Clean Water
              </Link>
              <Link
                to="/donate"
                search={{ cause: "hunger-relief" }}
                className="rounded-full bg-card p-4 hover:bg-secondary hover:border-border transition"
              >
                Hunger Relief
              </Link>
              <Link
                to="/donate"
                search={{ cause: "mothers-babies" }}
                className="rounded-full bg-card p-4 hover:bg-secondary hover:border-border transition"
              >
                Mothers &amp; Newborns
              </Link>
            </div>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
