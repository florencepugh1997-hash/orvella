import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ShareButtons } from "@/components/ShareButtons";
import { pageMeta } from "@/lib/seo";
import { org, updates } from "@/lib/site-content";

export const Route = createFileRoute("/updates/$slug")({
  loader: ({ params }) => updates.find((u) => u.slug === params.slug) ?? null,
  head: ({ loaderData }) => {
    if (!loaderData) {
      return pageMeta({
        title: "Update not found: Orvella Cares",
        description: "Field updates from Orvella Cares.",
        path: "/updates",
      });
    }
    return pageMeta({
      title: `${loaderData.title}: Orvella Cares`,
      description: loaderData.excerpt,
      path: `/updates/${loaderData.slug}`,
      image: `${org.domain}${loaderData.cover}`,
      type: "article",
    });
  },
  component: UpdatePage,
});

function UpdatePage() {
  const u = Route.useLoaderData();

  if (!u) {
    return (
      <div className="min-h-screen bg-background font-sans text-foreground">
        <PageHeader />
        <main className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h1 className="font-display text-3xl font-bold text-foreground">Update not found</h1>
          <Link to="/updates" className="mt-6 inline-block font-semibold text-primary">
            Back to all updates
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <Link to="/updates" className="text-sm font-semibold text-primary">
          ← All updates
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-primary">{u.date}</p>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-foreground">
          {u.title}
        </h1>
        <img
          src={u.cover}
          alt={u.title}
          width={1472}
          height={1104}
          className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover shadow-sm ring-1 ring-border"
        />
        <div className="mt-8 space-y-5 text-base leading-relaxed text-muted-foreground">
          {u.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-semibold text-foreground">Share this update</p>
          <div className="mt-3">
            <ShareButtons
              url={`${org.domain}/updates/${u.slug}`}
              text={`${u.title} — from Orvella Cares`}
            />
          </div>
        </div>

        <section className="mt-10 rounded-2xl bg-accent p-8 shadow-sm ring-1 ring-border">
          <h2 className="font-display text-xl font-bold text-foreground">
            Get a photo of what your gift did — join our update list
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            One short email a month. Unsubscribe any time.
          </p>
          <div className="mt-4">
            <NewsletterForm />
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-border pt-8">
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Give what you can
          </Link>
          <Link
            to="/updates"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            More updates
          </Link>
        </div>
      </main>
    </div>
  );
}