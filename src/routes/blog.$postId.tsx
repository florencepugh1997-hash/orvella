import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { posts } from "@/lib/blog";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/blog/$postId")({
  loader: ({ params }) => posts.find((p) => p.slug === params.postId) ?? null,
  head: ({ loaderData }) => {
    if (!loaderData) {
      return pageMeta({
        title: "Post not found: Orvella Cares",
        description: "Long reads from Orvella Cares.",
        path: "/blog",
      });
    }
    return pageMeta({
      title: `${loaderData.title}: Orvella Cares`,
      description: loaderData.excerpt,
      path: `/blog/${loaderData.slug}`,
      type: "article",
    });
  },
  component: PostPage,
});

function PostPage() {
  const post = Route.useLoaderData();

  if (!post) {
    return (
      <div className="min-h-screen bg-background font-sans text-foreground">
        <PageHeader />
        <main className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h1 className="font-display text-3xl font-bold text-foreground">Post not found</h1>
          <Link to="/blog" className="mt-6 inline-block font-semibold text-primary">
            Back to the blog
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <Link to="/blog" className="text-sm font-semibold text-primary">
          ← All posts
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-primary">{post.tag}</p>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-foreground">
          {post.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{post.date}</p>
        <div className="mt-8 space-y-5 text-base leading-relaxed text-muted-foreground">
          {post.paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3 border-t border-border pt-8">
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Give what you can
          </Link>
          <Link
            to="/"
            hash="contact"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Write to us
          </Link>
        </div>
      </main>
    </div>
  );
}