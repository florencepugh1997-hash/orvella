import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { ShareButtons } from "@/components/ShareButtons";
import { pageMeta } from "@/lib/seo";
import { fundraiseKit, org } from "@/lib/site-content";

export const Route = createFileRoute("/fundraise")({
  head: () =>
    pageMeta({
      title: "Fundraise for Us: Share Kit | Orvella Cares",
      description:
        "Start a fundraiser for Orvella Cares: instructions, a WhatsApp and Facebook share kit, a downloadable flyer and a link to create a Facebook fundraiser.",
      path: "/fundraise",
    }),
  component: FundraisePage,
});

function CopyBox({ title, message }: { title: string; message: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
      <h3 className="font-display text-lg font-bold text-foreground">{title}</h3>
      <p className="mt-3 whitespace-pre-wrap rounded-lg bg-background p-4 text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard.writeText(message);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="mt-3 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-deep"
      >
        {copied ? "Copied!" : "Copy message"}
      </button>
    </div>
  );
}

const steps = [
  {
    title: "Pick your moment",
    text: "A birthday, a run, a wedding or a quiet month — any occasion works. Decide a goal (even $100 goes far) and a date.",
  },
  {
    title: "Create your fundraiser",
    text: "Use our Facebook fundraiser link, or simply share your personal reason and point people to orvellacares.org/donate.",
  },
  {
    title: "Share with our kit",
    text: "Copy the WhatsApp or Facebook message below, download the flyer, and post it with your link. Add one photo of your own for a personal touch.",
  },
  {
    title: "Tell us, we amplify",
    text: "Email hello@orvellacares.org with your fundraiser link so our team can share it too — and send you the receipts for every gift.",
  },
];

function FundraisePage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Fundraise</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">Fundraise for us</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Turn your birthday, run or big day into clean water, school fees and warm meals. It takes
          about ten minutes to set up, and we give you the messages and flyer below.
        </p>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">How it works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
                <span className="font-display text-2xl font-bold text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">Your share kit</h2>
          <p className="mt-3 text-muted-foreground">
            Copy a ready-made message, share the link, or download the flyer to print or post.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <CopyBox title="Suggested WhatsApp message" message={fundraiseKit.whatsappMessage} />
            <CopyBox title="Suggested Facebook message" message={fundraiseKit.facebookMessage} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={fundraiseKit.flyerUrl}
              download
              className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
            >
              Download the flyer
            </a>
            <a
              href={fundraiseKit.facebookFundraiserUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
            >
              Create a Facebook fundraiser
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(fundraiseKit.whatsappMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
            >
              Share on WhatsApp
            </a>
          </div>
        </section>

        <section className="mt-12 rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
          <p className="text-sm font-semibold text-foreground">Share this page</p>
          <div className="mt-3">
            <ShareButtons
              url={`${org.domain}/fundraise`}
              text="I am fundraising for Orvella Cares. Join me or start your own:"
            />
          </div>
        </section>
      </main>
    </div>
  );
}