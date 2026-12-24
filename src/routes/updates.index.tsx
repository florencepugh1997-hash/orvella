import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { NewsletterForm } from "@/components/NewsletterForm";
import { pageMeta } from "@/lib/seo";
import { updates } from "@/lib/site-content";

export const Route = createFileRoute("/updates/")({
  head: () =>
    pageMeta({
      title: "Updates: News from the Field | Orvella Cares",
      description:
        "Field updates from Orvella Cares: what was raised, what it bought and the people who received it.",
      path: "/updates",
    }),
  component: UpdatesIndex,
});

function UpdatesIndex() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Updates</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          News from the field
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          What was raised, what it bought and the people who received it. New field updates are
          added here as campaigns close.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {updates.map((u) => (
            <article
              key={u.slug}
              className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border transition hover:shadow-md"
            >
              <img
                src={u.cover}
                alt={u.title}
                loading="lazy"
                width={1472}
                height={1104}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary">
                  {u.date}
                </p>
                <h2 className="mt-2 font-display text-xl font-bold text-foreground">{u.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {u.excerpt}
                </p>
                <Link
                  to="/updates/$slug"
                  params={{ slug: u.slug }}
                  className="mt-5 font-semibold text-primary hover:text-primary-deep"
                >
                  Read the update →
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-14 rounded-2xl bg-accent p-8 shadow-sm ring-1 ring-border sm:p-10">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Get a photo of what your gift did — join our update list
          </h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            One short email a month with the receipts, photos and stories from the causes you
            support. No spam, unsubscribe any time.
          </p>
          <div className="mt-5 max-w-xl">
            <NewsletterForm />
          </div>
        </section>
      </main>
    </div>
  );
}