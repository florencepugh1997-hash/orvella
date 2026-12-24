import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageMeta({
      title: "About: The Organization Behind Orvella Cares",
      description:
        "Orvella Cares is a nonprofit fighting for children, patients, families and elders. Read our story, values and how we show receipts.",
      path: "/about",
    }),
  component: AboutPage,
});

const timeline = [
  {
    year: "2021",
    text: "A group of friends forms a WhatsApp group and pays the first term of school fees for eleven children. No office, no staff, no website yet, just a shared spreadsheet and a promise to send receipts.",
  },
  {
    year: "2022",
    text: "The first borehole is drilled with money from forty donors. A local committee is elected, trained and funded before the drilling truck leaves, and it keeps the pump running without us.",
  },
  {
    year: "2023",
    text: "The education fund grows to cover full-year fees, uniforms and school supplies for its first cohort, and Saturday bag-packing days begin.",
  },
  {
    year: "2024",
    text: "Elder care visits start on Saturdays and the mothers' groups begin meeting weekly in community halls.",
  },
  {
    year: "2025",
    text: "Orvella Cares is formally registered as a nonprofit. Donations move to crypto with on-chain verification so every gift can be traced from the donor to the cause.",
  },
  {
    year: "2026",
    text: "Eight causes are live, including a personal campaign for Marie Stevens. The newsletter goes out monthly, and the blog publishes receipts from the field.",
  },
];

const values = [
  {
    title: "Proximity",
    text: "The people closest to a problem know it best. Every cause we run is led by volunteers and partners who live where the work happens. Our role is funding and follow-up, not rescue.",
  },
  {
    title: "Receipts",
    text: "Every campaign ends with a public account of what was raised and what it bought: the school, the pump, the parcel count. If we cannot show it, we do not claim it.",
  },
  {
    title: "Consent",
    text: "Families agree to their photos and stories being shared, in writing, before anything is published. A face on our website is always a face that chose to be there.",
  },
  {
    title: "No percentage taken",
    text: "The site does not take a cut of your donation. Volunteers on the ground work for a small stipend paid from the campaign budget, not from your gift.",
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">About us</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          The organization behind the gifts
        </h1>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-muted-foreground">
          <p className="text-lg text-foreground">
            Orvella Cares is a nonprofit organization fighting for the people that everything else
            overlooks: children in the slums, patients fighting cancer, families one bad season away
            from hunger, and elders nobody visits.
          </p>
          <p>
            We started in 2021 as a group of friends who kept meeting the same wall: organisations
            doing good work and generous people who wanted to help, never meeting. So we became the
            meeting point. No flagship office, no glossy annual report we wrote ourselves. Just a
            small team, local partners who know the families by name, and a promise to show
            receipts.
          </p>
          <p>
            We did not start with a plan. We started with a list of names and a shared frustration
            that good people wanted to help but did not know where their money went. So we built the
            thing we wished existed: a site where every donation is traceable, every cause is real,
            and every receipt is public.
          </p>
        </div>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">What we believe</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.title} className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
                <h3 className="font-display text-lg font-bold text-primary-deep">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">What we do</h2>
          <p className="mt-4 text-muted-foreground">
            We run eight causes, each led by local partners and each with its own dedicated fund:
          </p>
          <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Children in the Slums</li>
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Cancer Patients</li>
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Education for All</li>
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Hunger Relief</li>
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Clean Water</li>
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Elderly Care</li>
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Mothers &amp; Newborns</li>
            <li className="rounded-lg bg-card px-4 py-2 ring-1 ring-border">Marie Stevens&apos; Recovery</li>
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">How we got here</h2>
          <ol className="mt-5 space-y-4">
            {timeline.map((t) => (
              <li key={t.year} className="flex gap-4">
                <span className="font-display text-lg font-bold text-primary">{t.year}</span>
                <p className="text-sm leading-relaxed text-muted-foreground">{t.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">Where we work</h2>
          <p className="mt-4 text-muted-foreground">
            Africa, Asia and India, through local partners and committees. We do not open our own
            programs in a country; we fund and verify the people who already run them.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-foreground">How we are funded</h2>
          <p className="mt-4 text-muted-foreground">
            Donations only. Every gift goes to the cause you pick, and our costs (verification,
            transfer fees, field follow-up) are covered separately by the founders and occasional
            grants. The site takes no percentage, which is why the receipts can show the whole
            dollar.
          </p>
        </section>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-border pt-8">
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Give what you can
          </Link>
          <Link
            to="/transparency"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            See where money goes
          </Link>
          <Link
            to="/team"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Meet the team
          </Link>
          <Link
            to="/blog"
            className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
          >
            Read the blog
          </Link>
        </div>
      </main>
    </div>
  );
}