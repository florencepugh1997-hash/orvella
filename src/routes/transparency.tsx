import { createFileRoute, Link } from "@tanstack/react-router";
import { PageBody, PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title: "Transparency: Orvella Cares" },
      { name: "description", content: "Where your donation goes and how every payment is verified." },
    ],
  }),
  component: TransparencyPage,
});

function TransparencyPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <PageBody eyebrow="Transparency" title="Where the money goes">
        <p className="text-lg text-foreground">
          The short answer: to the cause you pick, paid directly to the people who deliver it. The
          longer answer follows.
        </p>
        <p>
          When you donate, we pay the school, the clinic, the driller or the food supplier directly.
          Money does not sit in an account waiting for a launch event. Our site takes no percentage
          of your gift, and the volunteers on the ground work for a small stipend that comes out of
          the campaign budget, not out of your donation.
        </p>
        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">
          Every campaign ends in public
        </h2>
        <p>
          When a cause closes, we publish what was raised, what it bought and who received it, with
          photos the families agreed to share. The newsletter carries the same summary once a
          month, whether or not you donated.
        </p>
        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">
          How payments are verified
        </h2>
        <p>
          Donations are made in crypto and checked against the blockchain before they count: a
          transaction is real, belongs to the donation it was pasted for, and arrived after the
          donation was created. Nothing is confirmed on trust alone.
        </p>
        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">What we ask of you</h2>
        <p>
          Read the receipts. If a campaign ever feels vague to you, write to
          hello@orvellacares.org and a human will answer with names and numbers.
        </p>
        <div className="flex flex-wrap gap-3 pt-6">
          <Link
            to="/"
            hash="causes"
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            See the causes
          </Link>
          <Link
            to="/"
            hash="contact"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Contact us
          </Link>
        </div>
      </PageBody>
    </div>
  );
}