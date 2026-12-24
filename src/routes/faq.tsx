import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { pageMeta } from "@/lib/seo";
import { faqs, org } from "@/lib/site-content";

export const Route = createFileRoute("/faq")({
  head: () =>
    pageMeta({
      title: "FAQ: How Orvella Cares Works | Orvella Cares",
      description:
        "Answers about registration, where your money goes, receipts, monthly donations and volunteering at Orvella Cares.",
      path: "/faq",
    }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Help</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-muted-foreground">
          Short, honest answers. Something still unclear? Write to{" "}
          <a href={`mailto:${org.email}`} className="font-semibold text-primary underline">
            {org.email}
          </a>
          .
        </p>
        <div className="mt-10 space-y-3">
          {faqs.map(({ q, a }) => (
            <details key={q} className="group rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
              <summary className="cursor-pointer list-none font-semibold text-foreground">
                {q}
              </summary>
              <p className="mt-3 leading-relaxed text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3 border-t border-border pt-8">
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Donate now
          </Link>
          <Link
            to="/contact"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Contact us
          </Link>
          <Link
            to="/transparency"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Our transparency
          </Link>
        </div>
      </main>
    </div>
  );
}