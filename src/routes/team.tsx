import { createFileRoute, Link } from "@tanstack/react-router";
import { PageBody, PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Team: Orvella Cares" },
      { name: "description", content: "The core team, volunteers and partners behind Orvella Cares." },
    ],
  }),
  component: TeamPage,
});

function TeamPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <PageBody eyebrow="People" title="The humans behind Orvella">
        <p className="text-lg text-foreground">
          Orvella Cares is a small core team plus a wider circle of volunteers across Africa, Asia
          and India. Nobody here is a full-time influencer. Most of us have day jobs and give the
          organization our evenings.
        </p>
        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">
          What the core team does
        </h2>
        <p>
          Coordination: keeping causes, partners and donors in the same conversation. Verification:
          checking every payment against the blockchain and every claim against a receipt. Stories:
          writing the updates, with consent, from the field.
        </p>
        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">What volunteers do</h2>
        <p>
          Packing parcels on Thursdays, visiting elders on Saturdays, sitting with patients during
          chemo hours, translating documents, fixing the website when it behaves strangely. If you
          can give a few hours a month, there is a place for you.
        </p>
        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">Partners</h2>
        <p>
          Local clinics and schools, water committees, community halls and churches that host our
          distributions. They run the work; we fund it and follow up.
        </p>
        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">Join us</h2>
        <p>
          Write to hello@orvellacares.org with the word "volunteer" and tell us an hour a month you
          can give. We will match you to a cause near your skills or your heart.
        </p>
        <div className="flex flex-wrap gap-3 pt-6">
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Support a cause
          </Link>
          <Link
            to="/about"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Read our story
          </Link>
        </div>
      </PageBody>
    </div>
  );
}