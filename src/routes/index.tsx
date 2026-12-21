import { createFileRoute, Link } from "@tanstack/react-router";
import { causes } from "@/lib/causes";
import { Leaderboard } from "@/components/Leaderboard";
import { ImpactStats, HowItWorks, Testimonials, Faq, ImpactStories, NewsUpdates, Newsletter, CommunityGallery, CommunityImpact, FeaturedCampaign, ContactSection } from "@/components/ExtraSections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Orvella Cares: Give hope where it's needed most" },
      { name: "description", content: "Orvella Cares is a nonprofit fighting for children, cancer patients, families facing hunger and more." },
      { property: "og:title", content: "Orvella Cares: Give hope where it's needed most" },
      { property: "og:description", content: "A nonprofit fighting for children, cancer patients and families facing hunger." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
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
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <img src="/orvellalogo.png" alt="Orvella Cares" className="h-12 w-auto" />
          <nav className="flex items-center gap-6 text-sm font-semibold">
            <Link to="/about" className="hidden hover:text-primary sm:inline">About</Link>
            <a href="#causes" className="hidden hover:text-primary sm:inline">Causes</a>
            <a href="#leaderboard" className="hidden hover:text-primary sm:inline">Top Givers</a>
            <Link to="/blog" className="hidden hover:text-primary lg:inline">Blog</Link>
            <Link to="/transparency" className="hidden hover:text-primary lg:inline">Transparency</Link>
            <Link to="/team" className="hidden hover:text-primary lg:inline">Team</Link>
            <Link to="/newsletter" className="hidden hover:text-primary lg:inline">Newsletter</Link>
            <Link to="/donate" search={{}} className="rounded-full bg-primary px-5 py-2.5 text-primary-foreground transition hover:bg-primary-deep">
              Donate
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 md:hidden">
          <img src="/don1.JPG" alt="" aria-hidden fetchPriority="high"
            className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-primary-deep/80" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-14 md:grid-cols-2 md:pb-24 md:pt-20">
          <div>
            <Eyebrow className="text-primary-foreground md:text-primary">Orvella Cares</Eyebrow>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-primary-foreground md:text-5xl md:text-foreground">
              Someone you will never meet needs a hand today.
            </h1>
            <p className="mt-5 max-w-md text-base text-primary-foreground/85 md:text-muted-foreground">
              Orvella Cares is a nonprofit fighting for the kids, mothers, elders and families that everything else overlooks. Pick a cause, give what you can, and we will show you what your money bought, down to the last exercise book.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#causes" className="rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground transition hover:bg-primary-deep">See who needs help</a>
              <a href="#about" className="rounded-lg border border-primary-foreground/40 px-7 py-3.5 font-semibold text-primary-foreground transition hover:border-primary-foreground md:border-border md:text-foreground md:hover:border-foreground">Our story</a>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="absolute -right-6 -top-6 h-40 w-40 rounded-full bg-accent" aria-hidden />
            <img src="/don1.JPG" alt="Photo from our field work" fetchPriority="high"
              className="relative aspect-[4/3] w-full rounded-2xl object-cover shadow-sm ring-1 ring-border" />
          </div>
        </div>
      </section>

      <div className="border-b border-border bg-primary px-6 py-4 text-center text-sm font-semibold text-primary-foreground">
        A nonprofit fighting for clean water, school fees, medicine and meals, across Africa, Asia and India.
      </div>

      <section id="about" className="border-b border-border bg-secondary py-20">
        <div className="mx-auto max-w-3xl px-6">
          <Eyebrow>Who we are</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground">A bridge between want and willing</h2>
          <p className="mt-5 text-base text-muted-foreground">
            We are a nonprofit organization, and we fight one battle: the gap between people who can help and people who need it. A student with talent but no fees. A mother with no one to teach her. A village with water a hundred metres away and no pump to bring it up.
          </p>
          <p className="mt-4 text-muted-foreground">
            So we built the bridge. You choose a cause and give what you can. We pass the money to the volunteers and partners on the ground who know the families by name, and we pay suppliers directly so it lands where it should. Then we come back and tell you what happened, with numbers and photos the families have agreed to share. That loop, gift to receipt, is the whole promise.
          </p>
          <Link to="/about" className="mt-6 inline-block font-semibold text-primary hover:text-primary-deep">
            Read the full story
          </Link>
          <ImpactStats />
        </div>
      </section>

      <section id="causes" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <Eyebrow>The causes</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold text-foreground">Choose who you'd like to help</h2>
            <p className="mt-4 text-muted-foreground">Every cause here has people working on it every day, and one is a personal fight we are following closely. Pick the one closest to your heart and give what you can.</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {causes.map((c) => (
              <article key={c.id} className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border transition hover:shadow-md">
                <img src={c.image} alt={c.title} loading="lazy" width={1472} height={1104}
                  className="aspect-[4/3] w-full object-cover" />
                <div className="flex flex-1 flex-col p-4 sm:p-6">
                  <h3 className="font-display text-base font-bold text-foreground sm:text-xl">{c.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground sm:text-base">{c.text}</p>
                  <Link to="/donate" search={{ cause: c.id }}
                    className="mt-4 inline-flex items-center justify-center rounded-full bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-deep sm:mt-5 sm:px-6 sm:py-3 sm:text-base">
                    <span className="sm:hidden">Donate</span>
                    <span className="hidden sm:inline">Donate to this cause</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FeaturedCampaign />
      <CommunityGallery />
      <CommunityImpact />
      <HowItWorks />
      <ImpactStories />
      <Leaderboard />
      <NewsUpdates />
      <Testimonials />
      <Newsletter />
      <Faq />
      <ContactSection />

      <footer className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3">
          <div>
            <img src="/orvellalogo.png" alt="Orvella Cares" className="h-10 w-auto" />
            <p className="mt-4 text-sm text-muted-foreground">
              A nonprofit fighting for children, patients, families and elders. We find the need, you bring the help, and we both check the receipts.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">Explore</p>
            <nav className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/about" className="hover:text-primary">About</Link>
              <Link to="/transparency" className="hover:text-primary">Transparency</Link>
              <Link to="/team" className="hover:text-primary">Team</Link>
              <Link to="/blog" className="hover:text-primary">Blog</Link>
              <a href="#causes" className="hover:text-primary">Causes</a>
              <a href="#faq" className="hover:text-primary">FAQ</a>
              <a href="#contact" className="hover:text-primary">Contact</a>
            </nav>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">Get involved</p>
            <nav className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/donate" search={{}} className="hover:text-primary">Donate</Link>
              <Link to="/newsletter" className="hover:text-primary">Newsletter</Link>
              <a href="mailto:hello@orvellacares.org" className="hover:text-primary">hello@orvellacares.org</a>
              <a href="tel:+14044653805" className="hover:text-primary">Call or text: (404) 465-3805</a>
              <a href="https://wa.me/14044653805" target="_blank" rel="noreferrer" className="hover:text-primary">WhatsApp: (404) 465-3805</a>
              <a href="https://t.me/orvellacares" target="_blank" rel="noreferrer" className="hover:text-primary">Telegram: @orvellacares</a>
            </nav>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted-foreground">
            © {new Date().getFullYear()} Orvella Cares. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}