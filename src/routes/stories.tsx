import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { ShareButtons } from "@/components/ShareButtons";
import { pageMeta } from "@/lib/seo";
import { org, stories } from "@/lib/site-content";

export const Route = createFileRoute("/stories")({
  head: () =>
    pageMeta({
      title: "Stories: People You Can Help Today | Orvella Cares",
      description:
        "Meet six children, mothers and elders your gift can help — read their stories and help one person today with a preset donation.",
      path: "/stories",
    }),
  component: StoriesPage,
});

function StoriesPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Stories</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          People you can help today
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Six real needs from the communities we work with. Every gift is receipted and you will see
          the photo proof of what it did.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((s) => (
            <article
              key={s.id}
              className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border"
            >
              <img
                src={s.image}
                alt={`${s.name}, ${s.age}`}
                loading="lazy"
                width={1472}
                height={1104}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary">
                  Need · ${s.cost}
                </p>
                <h2 className="mt-2 font-display text-xl font-bold text-foreground">
                  {s.name}, {s.age}
                </h2>
                <p className="mt-1 text-sm font-semibold text-primary-deep">{s.need}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {s.story}
                </p>
                <Link
                  to="/donate"
                  search={{ cause: s.causeId, amount: s.cost }}
                  className="mt-5 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
                >
                  Help {s.name} · ${s.cost}
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-semibold text-foreground">Share these stories</p>
          <div className="mt-3">
            <ShareButtons
              url={`${org.domain}/stories`}
              text="These six people need a hand today. Meet them and help one:"
            />
          </div>
        </div>
      </main>
    </div>
  );
}