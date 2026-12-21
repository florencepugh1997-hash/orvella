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
          Orvella Cares is a small core team plus a wider circle of volunteers
          across Africa, Asia and India. Nobody here is a full-time
          influencer. Most of us have day jobs and give the organization our
          evenings.
        </p>

        <h2 className="pt-4 font-display text-2xl font-bold text-foreground">
          Core team
        </h2>
        <div className="mt-4 space-y-6">
          <div className="rounded-[2rem] bg-card p-8 shadow-sm ring-1 ring-border">
            <h3 className="font-display text-xl font-bold text-primary-deep">Maria Chen</h3>
            <p className="mt-2 text-sm text-muted-foreground">Founder & Executive Director</p>
            <p className="mt-2 text-muted-foreground">
              Maria started Orvella Cares in 2023 after watching a donation
              disappear into an organization that could not show a receipt. She
              leads strategy, partnerships and donor relations, and makes sure
              every gift is traceable from dollar to delivery.
            </p>
          </div>
          <div className="rounded-[2rem] bg-card p-8 shadow-sm ring-1 ring-border">
            <h3 className="font-display text-xl font-bold text-primary-deep">Arjun Patel</h3>
            <p className="text-sm font-semibold text-primary-deep">Operations Lead</p>
            <p className="mt-2 text-muted-foreground">
              Arjun runs field operations across our partner communities. He
              verifies that each project exists before we list it, walks every
              site before we fund it, and stays after the check is cashed to
              make sure the money arrived where it was supposed to go.
            </p>
          </div>
          <div className="rounded-[2rem] bg-card p-8 shadow-sm ring-1 ring-border">
            <h3 className="font-display text-xl font-bold text-primary-deep">Nia Mensah</h3>
            <p className="text-sm font-semibold text-primary-deep">Community Partnerships</p>
            <p className="mt-2 text-muted-foreground">
              Nia builds relationships with the clinics, schools and community
              groups we fund. She knows which schools need uniforms before the
              term starts, which wells need repairs before they break, and which
              elders are waiting for a visit. She is our eyes and ears on the
              ground.
            </p>
          </div>
        </div>

        <h2 className="pt-4 font-display text-2xl font-bold text-foreground mt-8">
          What volunteers do
        </h2>
        <p className="mt-4 text-foreground">
          Volunteers pack food parcels on Thursdays, visit elders on Saturdays,
          sit with patients during chemo hours, translate documents, and fix the
          website when it behaves strangely. If you can give a few hours a
          month, there is a place for you.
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
          <a
            href="mailto:hello@orvellacares.org?subject=Volunteer"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Write to us
          </Link>
        </div>

        <h2 className="pt-4 font-display text-2xl font-bold text-foreground mt-8">
          Partners
        </h2>
        <p className="mt-4 text-foreground">
          Local clinics and schools, water committees, community halls and
          churches that host our distributions. They run the work; we fund it
          and follow up.
        </p>
        <div className="flex flex-wrap gap-3 pt-6">
          <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
            <h4 className="font-semibold text-primary-deep">Rural Health Clinic Network</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              Primary care partners who refer mothers to our maternity program
              and verify health outcomes in the communities we serve.
            </p>
          </div>
          <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
            <h4 className="font-semibold text-primary-deep">Community Water Committee</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              Local volunteers who maintain the boreholes we fund, collect the
              maintenance levy, and report back when repairs are needed so no
              pump is ever abandoned.
            </p>
          </div>
          <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
            <h4 className="font-semibold text-primary-deep">Village School Committee</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              Teachers and parents who verify attendance, manage the uniform
              distribution, and tell us immediately when a child is at risk of
              dropping out because fees are unpaid.
            </p>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
