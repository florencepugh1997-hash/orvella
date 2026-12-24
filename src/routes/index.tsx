import { createFileRoute, Link } from "@tanstack/react-router";
import { causes } from "@/lib/causes";
import {
  ImpactStats,
  HowItWorks,
  Testimonials,
  Faq,
  ImpactStories,
  NewsUpdates,
  Newsletter,
  CommunityGallery,
  CommunityImpact,
  FeaturedCampaign,
  ContactSection,
  AppealVideo,
  RecentSupporters,
  TenDollarTimeline,
} from "@/components/ExtraSections";
import { orgJsonLd, pageMeta } from "@/lib/seo";
import { MobileNav } from "@/components/MobileNav";

export const Route = createFileRoute("/")({
  head: () =>
    pageMeta({
      title: "Orvella Cares: Give hope where it's needed most",
      description:
        "Orvella Cares is a nonprofit fighting for children, cancer patients, families facing hunger and more. See what your gift bought, down to the receipt.",
      path: "/",
    }),
  component: Index,
});

function Eyebrow({ children, className = "" }: { children: string; className?: string }) {
  return (
    <p className={`text-xs font-bold uppercase tracking-[0.2em] text-primary ${className}`}>
      {children}
    </p>
  );
}

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: orgJsonLd() }}
      />
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/">
            <img src="/orvellalogo.png" alt="Orvella Cares" className="h-12 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <nav className="flex items-center gap-5 text-sm font-semibold">
              <Link to="/about" className="hidden hover:text-primary sm:inline">About</Link>
              <a href="#causes" className="hidden hover:text-primary sm:inline">Causes</a>
              <Link to="/impact" className="hidden hover:text-primary lg:inline">Impact</Link>
              <Link to="/stories" className="hidden hover:text-primary lg:inline">Stories</Link>
              <Link to="/blog" className="hidden hover:text-primary lg:inline">Blog</Link>
              <Link
                to="/donate"
                search={{}}
                className="rounded-full bg-primary px-5 py-2.5 text-primary-foreground transition hover:bg-primary-deep"
              >
                Donate
              </Link>
            </nav>
            <MobileNav />
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 md:hidden">
          <img
            src="/don1.JPG"
            alt=""
            aria-hidden
            fetchPriority="high"
            width={1472}
            height={1104}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-primary-deep/80" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-14 md:grid-cols-2 md:pb-24 md:pt-20">
          <div>
            <Eyebrow className="text-primary-foreground md:text-primary">Orvella Cares</Eyebrow>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-primary-foreground md:text-5xl md:text-foreground">
              Someone you will never meet needs a hand today.
            </h1>
            <p className="mt-5 max-w-md text-base text-primary-foreground/85 md:text-muted-foreground">
              Orvella Cares is a nonprofit fighting for the kids, mothers, elders and families that
              everything else overlooks. Pick a cause, give what you can, and we will show you what
              your money bought, down to the last exercise book.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#causes"
                className="rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground transition hover:bg-primary-deep"
              >
                See who needs help
              </a>
              <a
                href="#appeal"
                className="rounded-lg border border-primary-foreground/40 px-7 py-3.5 font-semibold text-primary-foreground transition hover:border-primary-foreground md:border-border md:text-foreground md:hover:border-foreground"
              >
                Watch our 60-second appeal
              </a>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="absolute -right-6 -top-6 h-40 w-40 rounded-full bg-accent" aria-hidden />
            <img
              src="/don1.JPG"
              alt="Photo from our field work"
              fetchPriority="high"
              width={1472}
              height={1104}
              className="relative aspect-[4/3] w-full rounded-2xl object-cover shadow-sm ring-1 ring-border"
            />
          </div>
        </div>
      </section>

      <div className="border-b border-border bg-primary px-6 py-4 text-center text-sm font-semibold text-primary-foreground">
        A nonprofit fighting for clean water, school fees, medicine and meals, across Africa, Asia
        and India.
      </div>

      <div id="appeal">
        <AppealVideo />
      </div>

      <section id="about" className="border-b border-border bg-secondary py-20">
        <div className="mx-auto max-w-3xl px-6">
          <Eyebrow>Who we are</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground">
            A bridge between want and willing
          </h2>
          <p className="mt-5 text-base text-muted-foreground">
            We are a nonprofit organization, and we fight one battle: the gap between people who can
            help and people who need it. A student with talent but no fees. A mother with no one to
            teach her. A village with water a hundred metres away and no pump to bring it up.
          </p>
          <p className="mt-4 text-muted-foreground">
            So we built the bridge. You choose a cause and give what you can. We pass the money to
            the volunteers and partners on the ground who know the families by name, and we pay
            suppliers directly so it lands where it should. Then we come back and tell you what
            happened, with numbers and photos the families have agreed to share. That loop, gift to
            receipt, is the whole promise.
          </p>
          <Link
            to="/about"
            className="mt-6 inline-block font-semibold text-primary hover:text-primary-deep"
          >
            Read the full story
          </Link>
          <ImpactStats />
        </div>
      </section>

      <section id="causes" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <Eyebrow>The causes</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground">
              Choose who you'd like to help
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every cause here has people working on it every day, and one is a personal fight we are
              following closely. Pick the one closest to your heart and give what you can.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {causes.map((c) => (
              <article
                key={c.id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border transition hover:shadow-md"
              >
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  width={1472}
                  height={1104}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-4 sm:p-6">
                  <h3 className="font-display text-base font-bold text-foreground sm:text-xl">
                    {c.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground sm:text-base">{c.text}</p>
                  <Link
                    to="/donate"
                    search={{ cause: c.id }}
                    className="mt-4 inline-flex items-center justify-center rounded-full bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-deep sm:mt-5 sm:px-6 sm:py-3 sm:text-base"
                  >
                    <span className="sm:hidden">Donate</span>
                    <span className="hidden sm:inline">Donate to this cause</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-10">
            <Link
              to="/stories"
              className="font-semibold text-primary hover:text-primary-deep"
            >
              Read individual stories and help one person →
            </Link>
          </div>
        </div>
      </section>

      <FeaturedCampaign />
      <TenDollarTimeline />
      <CommunityGallery />
      <CommunityImpact />
      <HowItWorks />
      <ImpactStories />
      <RecentSupporters />
      <NewsUpdates />
      <Testimonials />
      <Newsletter />
      <Faq />
      <ContactSection />
    </div>
  );
}