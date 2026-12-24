import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { pageMeta } from "@/lib/seo";
import { teamMembers as team } from "@/lib/site-content";

export const Route = createFileRoute("/team")({
  head: () =>
    pageMeta({
      title: "Team: The People Behind Orvella Cares",
      description:
        "Meet the core team behind Orvella Cares — the people who verify every project, write the receipts and answer your emails.",
      path: "/team",
    }),
  component: TeamPage,
});

const volunteerWork = [
  "Packing food parcels on Thursdays, and delivering them to homes that cannot travel.",
  "Visiting elders on Saturdays with groceries, medicine and time.",
  "Sitting with patients during chemo hours so they are not alone.",
  "Translating documents, letters and clinic notes for families.",
  "Photographing the work with signed consent, and keeping the consent folder current.",
  "Maintaining the website, the newsletter and the mailbox when they misbehave.",
];

const partners = [
  {
    name: "Rural Health Clinic Network",
    text: "Primary care partners who refer mothers to our maternity program, run the antenatal checkups, and verify health outcomes in the communities we serve.",
  },
  {
    name: "Community Water Committees",
    text: "Local volunteers who maintain the boreholes we fund, collect the maintenance levy, and report back when repairs are needed so no pump is ever abandoned.",
  },
  {
    name: "Village School Committees",
    text: "Teachers and parents who verify attendance, manage the uniform distribution, and tell us immediately when a child is at risk of dropping out because fees are unpaid.",
  },
  {
    name: "Community Halls & Churches",
    text: "The halls, churches and community centres that host our distributions, mothers' groups and elder visits. They give the work a roof and a chair in the circle.",
  },
];

function TeamPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">People</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          The humans behind Orvella
        </h1>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-muted-foreground">
          <p className="text-lg text-foreground">
            Orvella Cares is a small core team plus a wider circle of volunteers across Africa, Asia
            and India. Nobody here is a full-time influencer. Most of us have day jobs and give the
            organization our evenings.
          </p>
          <p>
            We stay small on purpose. A small team can know every family by name, answer every
            donor email personally, and publish a receipt for every campaign without a committee
            rewriting the numbers. What we lack in size we make up for in follow-through.
          </p>
        </div>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">Core team</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {team.map((m) => (
              <div
                key={m.name}
                className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border"
              >
                <img
                  src={m.photo}
                  alt={`${m.name}, ${m.role}`}
                  loading="lazy"
                  width={1472}
                  height={1104}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-primary-deep">{m.name}</h3>
                    <p className="text-sm font-semibold text-primary">{m.role}</p>
                  </div>
                  <a
                    href={`mailto:${m.email}`}
                    className="mt-2 inline-block break-all text-sm font-semibold text-muted-foreground hover:text-primary"
                  >
                    {m.email}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">How the team works</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
              <h3 className="font-display text-lg font-bold text-primary-deep">Everyone verifies</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                There is no separate trust department. Whoever lists a cause walks the site, meets
                the partner, and signs off on the first receipt before a dollar is spent.
              </p>
            </div>
            <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
              <h3 className="font-display text-lg font-bold text-primary-deep">Local leads</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Each cause is run by a local partner, not by us. We fund, verify and report; they
                decide what the community actually needs.
              </p>
            </div>
            <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
              <h3 className="font-display text-lg font-bold text-primary-deep">Receipts in public</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every campaign closes with a public account of what was raised and what it bought.
                The team writes it down whether the number looks good or not.
              </p>
            </div>
            <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
              <h3 className="font-display text-lg font-bold text-primary-deep">Small stipends</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Staff and field volunteers receive a modest stipend from the campaign budget. It is
                listed on the closing receipt like every other line.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">What volunteers do</h2>
          <ul className="mt-4 space-y-3 text-muted-foreground">
            {volunteerWork.map((v) => (
              <li key={v} className="flex items-start gap-2 text-sm leading-relaxed">
                <span className="shrink-0 text-primary">✓</span>
                {v}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">Partners</h2>
          <p className="mt-3 text-muted-foreground">
            Local clinics and schools, water committees, community halls and churches that host our
            distributions. They run the work; we fund it and follow up.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {partners.map((p) => (
              <div key={p.name} className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
                <h4 className="font-semibold text-primary-deep">{p.name}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">Join us</h2>
          <p className="mt-3 text-muted-foreground">
            We are always looking for a few more pairs of hands for the Saturday round, the Thursday
            parcel packing, and the weekly inbox. If you can give an hour a month, there is a place
            for you. Tell us what you are good at and how much time you have, and we will match you
            to a cause near your skills or your heart.
          </p>
        </section>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-border pt-8">
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Support a cause
          </Link>
          <a
            href="mailto:hello@orvellacares.org?subject=Volunteer"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Volunteer: write to us
          </a>
          <Link
            to="/about"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Read our story
          </Link>
        </div>
      </main>
    </div>
  );
}