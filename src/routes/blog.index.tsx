import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { posts } from "@/lib/blog";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/blog/")({
  head: () =>
    pageMeta({
      title: "Blog: Long Reads from the Field | Orvella Cares",
      description:
        "Long reads on what we fund, how we verify it and the people it reaches — only our own receipts.",
      path: "/blog",
    }),
  component: BlogIndex,
});

function readMinutes(paragraphs: string[]) {
  return Math.max(1, Math.round(paragraphs.join(" ").split(/\s+/).length / 200));
}

function BlogIndex() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Blog</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          Long reads from the work
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Eight pieces on what we fund, how we verify it, and the people it reaches. No summaries of
          other people's news; only our own receipts. Click any topic to read the full article.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {posts.map((p) => (
            <Link
              key={p.slug}
              to="/blog/$postId"
              params={{ postId: p.slug }}
              className="group flex flex-col rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border transition hover:shadow-md"
            >
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary">
                {p.tag}
              </span>
              <h2 className="mt-3 font-display text-xl font-bold text-foreground">{p.title}</h2>
              <p className="mt-3 flex-1 text-sm text-muted-foreground">{p.excerpt}</p>
              <div className="mt-5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  {p.date} · {readMinutes(p.paragraphs)} min read
                </span>
                <span className="text-sm font-semibold text-primary group-hover:text-primary-deep">
                  Read full article →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}