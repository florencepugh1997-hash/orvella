import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { pageMeta } from "@/lib/seo";
import { impactRegions, impactStatLabels } from "@/lib/site-content";

const statKeys = ["childrenHelped", "mealsServed", "schoolKits", "waterPoints"] as const;

export const Route = createFileRoute("/impact")({
  head: () =>
    pageMeta({
      title: "Our Impact: Africa, Asia & India | Orvella Cares",
      description:
        "Where Orvella Cares works: Africa, Asia and India. Children helped, meals served, school kits given and water points built.",
      path: "/impact",
    }),
  component: ImpactPage,
});

function ImpactPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Impact</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          Where your gifts go to work
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Three regions, one promise: every number below comes from a receipt and a partner who
          knows the families by name.
        </p>

        <div className="mt-12 space-y-8">
          {impactRegions.map((r) => (
            <section
              key={r.name}
              className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border"
            >
              <div className="grid md:grid-cols-[280px_1fr]">
                <img
                  src={r.image}
                  alt={`Our work in ${r.name}`}
                  loading="lazy"
                  width={1472}
                  height={1104}
                  className="h-48 w-full object-cover md:h-full"
                />
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold text-foreground">{r.name}</h2>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      {r.countries}
                    </p>
                  </div>
                  <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                    {statKeys.map((k) => (
                      <div key={k} className="border-t-2 border-primary pt-3">
                        <dt className="text-sm text-muted-foreground">{impactStatLabels[k]}</dt>
                        <dd className="mt-1 font-display text-2xl font-bold text-foreground">
                          {r.stats[k]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-border pt-8">
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Give to a cause
          </Link>
          <Link
            to="/transparency"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            See where the money goes
          </Link>
          <Link
            to="/stories"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Read the stories
          </Link>
        </div>
      </main>
    </div>
  );
}