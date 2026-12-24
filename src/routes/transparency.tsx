import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { pageMeta } from "@/lib/seo";
import {
  allocation,
  legalLinks,
  org,
  photoGallery,
  sampleReceipts,
  teamMembers,
} from "@/lib/site-content";

export const Route = createFileRoute("/transparency")({
  head: () =>
    pageMeta({
      title: "Where Your Money Goes: Orvella Cares",
      description:
        "How Orvella Cares spends donations: 85% to programs, 10% operations, 5% fundraising. Sample receipts, our team, contact details and photo proof.",
      path: "/transparency",
    }),
  component: TransparencyPage,
});

function TransparencyPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Transparency</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          Where your money goes
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          The short answer: to the cause you pick, paid directly to the people who deliver it. Here
          is the longer answer, with the numbers and the receipts.
        </p>

        {/* Allocation breakdown */}
        <section className="mt-12" aria-labelledby="allocation-heading">
          <h2 id="allocation-heading" className="font-display text-2xl font-bold text-foreground">
            How every donation is allocated
          </h2>
          <div className="mt-5 rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border sm:p-8">
            <div
              className="flex h-5 w-full overflow-hidden rounded-full bg-secondary"
              role="img"
              aria-label={`Allocation: ${allocation.map((a) => `${a.label} ${a.percent}%`).join(", ")}`}
            >
              {allocation.map((a) => (
                <div
                  key={a.label}
                  className={a.color}
                  style={{ width: `${a.percent}%` }}
                  title={`${a.label}: ${a.percent}%`}
                />
              ))}
            </div>
            <ul className="mt-6 space-y-4">
              {allocation.map((a) => (
                <li key={a.label} className="flex items-start gap-3">
                  <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${a.color}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-foreground">{a.label}</span>
                      <span className="font-display text-xl font-bold text-foreground">
                        {a.percent}%
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{a.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How donations are spent */}
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">
            How donations are spent
          </h2>
          <div className="mt-4 space-y-4 text-muted-foreground">
            <p>
              When you donate, we pay the school, the clinic, the driller or the food supplier
              directly. Money does not sit in an account waiting for a launch event. The site takes
              no percentage of your gift, and the volunteers on the ground work for a small stipend
              that comes out of the campaign budget, not out of your donation.
            </p>
            <p>
              Every campaign ends in public: what was raised, what it bought and who received it,
              with receipts and photos the families agreed to share. The newsletter carries the same
              summary once a month, whether or not you donated.
            </p>
            <p>
              Crypto donations are checked against the blockchain before they count: a transaction is
              real, belongs to the donation it was pasted for, and arrived after the donation was
              created. Nothing is confirmed on trust alone. Gift cards are verified by our team
              before they count, and card payments go through Cryptomus.
            </p>
          </div>
        </section>

        {/* Sample receipts */}
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">Sample receipts</h2>
          <p className="mt-3 text-muted-foreground">
            Placeholder examples of the proof we publish for each campaign.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {sampleReceipts.map((r) => (
              <article
                key={r.title}
                className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border"
              >
                <img
                  src={r.image}
                  alt={r.title}
                  loading="lazy"
                  width={1472}
                  height={1104}
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-foreground">{r.title}</h3>
                    <span className="font-display text-lg font-bold text-primary">{r.amount}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {r.date} · Sample
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground">{r.note}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            Donation receipts are available by email: write to{" "}
            <a href={`mailto:${org.email}`} className="font-semibold text-primary underline">
              {org.email}
            </a>{" "}
            with your donation date and we will send an official copy.
          </p>
        </section>

        {/* Photo gallery */}
        <section className="mt-12" aria-labelledby="gallery-heading">
          <h2 id="gallery-heading" className="font-display text-2xl font-bold text-foreground">
            Photo gallery
          </h2>
          <p className="mt-3 text-muted-foreground">
            Snapshots from the villages, clinics and community halls where the work happens.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {photoGallery.map((g) => (
              <figure
                key={g.src}
                className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border"
              >
                <img
                  src={g.src}
                  alt={g.caption}
                  loading="lazy"
                  width={1472}
                  height={1104}
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="p-4 text-xs leading-relaxed text-muted-foreground">
                  {g.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Trust & accountability */}
        <section id="trust" className="mt-16 scroll-mt-24">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Trust &amp; accountability
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold text-foreground">
            The people and the paperwork
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            A small team, named partners, and a registered address you can write to.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {teamMembers.map((m) => (
              <article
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
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-primary-deep">{m.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-primary">{m.role}</p>
                  <a
                    href={`mailto:${m.email}`}
                    className="mt-2 inline-block break-all text-xs font-semibold text-muted-foreground hover:text-primary"
                  >
                    {m.email}
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
              <h3 className="font-display text-lg font-bold text-foreground">Contact</h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="font-semibold text-foreground">Email</dt>
                  <dd>
                    <a href={`mailto:${org.email}`} className="text-primary hover:underline">
                      {org.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">WhatsApp</dt>
                  <dd>
                    <a
                      href={org.whatsapp.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline"
                    >
                      {org.whatsapp.display}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Registered address</dt>
                  <dd className="text-muted-foreground">{org.address}</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
              <h3 className="font-display text-lg font-bold text-foreground">Legal</h3>
              <nav className="mt-3 flex flex-col gap-2 text-sm">
                {legalLinks.map((l) => (
                  <Link key={l.to} to={l.to} className="font-semibold text-primary hover:underline">
                    {l.label}
                  </Link>
                ))}
                <Link
                  to="/contact"
                  className="font-semibold text-primary hover:underline"
                >
                  Contact us
                </Link>
              </nav>
            </div>
          </div>
        </section>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-border pt-8">
          <Link
            to="/"
            hash="causes"
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            See the causes
          </Link>
          <Link
            to="/impact"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            See our impact
          </Link>
          <Link
            to="/contact"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Contact us
          </Link>
        </div>
      </main>
    </div>
  );
}