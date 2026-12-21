import { createFileRoute, Link } from "@tanstack/react-router";
import { HandHeart } from "lucide-react";
import { PageBody, PageHeader } from "@/components/PageHeader";
import { causes } from "@/lib/causes";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About: Orvella Cares" },
      { name: "description", content: "The story, mission and people behind Orvella Cares." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <PageBody eyebrow="About us" title="The organization behind the gifts">
        <div className="mt-8 space-y-8">
          <p className="text-lg text-foreground">
            Orvella Cares is a nonprofit organization fighting for the people
            that everything else overlooks: children in the slums, patients
            fighting cancer, families one bad season away from hunger, and
            elders nobody visits.
          </p>
          <p>
            We started in 2023 as a group of friends who kept meeting the same
            wall: organisations doing good work and generous people who wanted
            to help, never meeting. So we became the meeting point. No flagship
            office, no glossy annual report we wrote ourselves. Just a small
            team, local partners who know the families by name, and a promise to
            show receipts.
          </p>

          <h2 className="pt-4 font-display text-2xl font-bold text-foreground">
            What we believe
          </h2>
          <p className="mt-4 text-foreground">
            <strong className="text-primary-deep">Proximity.</strong> The people
            closest to a problem know it best. Every cause we run is led by
            volunteers and partners who live where the work happens, and our
            role is funding and follow-up, not rescue.
          </p>
          <p className="mt-4 text-foreground">
            <strong className="text-foreground">Receipts.</strong> Every
            campaign ends with a public account of what was raised and what it
            bought: the school, the pump, the parcel count. If we cannot show
            it, we do not claim it.
          </p>
          <p className="mt-4 text-foreground">
            <strong className="text-foreground">Consent.</strong> Families agree
            to their photos and stories being shared, in writing, before
            anything is published. A face on our website is always a face that
            chose to be there.
          </p>
          <p>
            <strong className="text-foreground">No percentage taken.</strong>
            The site does not take a cut of your donation. Volunteers on the
            ground work for a small stipend paid from the campaign budget, not
            from your gift.
          </p>

          <h2 className="pt-4 font-display text-2xl font-bold text-foreground">
            How we got here
          </h2>
          <p className="mt-4 text-foreground">
            2023: a WhatsApp group pays the first term of school fees for
            eleven children. 2024: the first borehole is drilled with money
            from forty donors, and its committee keeps it running without us.
            2025: the organization is formally registered as a nonprofit and
            donations move to crypto with on-chain verification. 2026: eight
            causes, a personal campaign for Marie Stevens, and a newsletter
            that people actually open.
          </p>
          <p className="mt-4 text-foreground">
            We did not start with a plan. We started with a list of names and a
            shared frustration that good people wanted to help but did not know
            where their money went. So we built the thing we wished existed: a
            site where every donation is traceable, every cause is real, and
            every receipt is public.
          </p>

          <h2 className="pt-4 font-display text-2xl font-bold text-foreground">
            Where we work
          </h2>
          <p className="mt-4 text-foreground">
            Africa, Asia and India, through local partners and committees. We do
            not open our own programs in a country; we fund and verify the
            people who already run them.
          </p>
          <div className="flex flex-wrap gap-3 pt-6">
            <Link
              to="/donate"
              search={{}}
              className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
            >
              Give what you can
            </Link>
            <Link
              to="/donate"
              search={{ cause: "slum-children" }}
              className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
            >
              Support Children in the Slums
            </Link>
          <Link
            to="/donate"
            search={{ cause: "cancer-care" }}
            className="rounded-full bg-card p-4 hover:bg-secondary hover:border-border transition"
          >
            Cancer Patients
          </Link>
          <Link
            to="/donate"
            search={{ cause: "clean-water" }}
            className="rounded-full bg-card p-4 hover:bg-secondary hover:border-border transition"
          >
            Clean Water
          </Link>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
