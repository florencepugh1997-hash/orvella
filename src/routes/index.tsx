import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { causes } from "@/lib/causes";
import { Leaderboard } from "@/components/Leaderboard";
import { ImpactStats, HowItWorks, Testimonials, Faq, ImpactStories, NewsUpdates, Newsletter, CommunityGallery, CommunityImpact, FeaturedCampaign, ContactSection } from "@/components/ExtraSections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Orvella Cares: Give hope where it's needed most" },
      { name: "description", content: "Support children in slums, cancer patients, families facing hunger and more with Orvella Cares." },
      { property: "og:title", content: "Orvella Cares: Give hope where it's needed most" },
      { property: "og:description", content: "Support children in slums, cancer patients, families facing hunger and more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Wave({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M0,64 C360,140 1080,-20 1440,64 L1440,120 L0,120 Z" fill="currentColor" />
    </svg>
  );
}

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="sticky top-0 z-20 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <img src="/orvellalogo.png" alt="Orvella Cares" className="h-14 w-auto" />
          <nav className="flex items-center gap-6 text-sm font-semibold">
            <a href="#about" className="hidden hover:text-primary sm:inline">About</a>
            <a href="#causes" className="hidden hover:text-primary sm:inline">Causes</a>
            <a href="#leaderboard" className="hidden hover:text-primary sm:inline">Top Givers</a>
            <Link to="/donate" search={{}} className="rounded-full bg-primary px-5 py-2.5 text-primary-foreground transition hover:bg-primary-deep">
              Donate
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 md:hidden">
          <img src="/don1.JPG" alt="" aria-hidden fetchPriority="high"
            className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-primary-deep/75" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-28 pt-12 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-primary-foreground/15 px-4 py-1.5 text-sm font-semibold text-primary-foreground md:bg-secondary md:text-primary">Every gift goes straight to the cause</span>
            <h1 className="mt-5 font-display text-5xl font-bold leading-tight text-primary-foreground md:text-6xl md:text-primary-deep">
              Someone you will never meet needs a <span className="text-accent md:text-primary">hand</span> today.
            </h1>
            <p className="mt-5 max-w-md text-lg text-primary-foreground/85 md:text-muted-foreground">
              Orvella Cares connects small gifts from people like you to the kids, mothers, elders and families who need them. Pick a cause, give what you can, and we will show you what your money bought, down to the last exercise book.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#causes" className="rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary-deep">See who needs help</a>
              <a href="#about" className="rounded-full border-2 border-primary-foreground/40 px-7 py-3.5 font-semibold text-primary-foreground transition hover:border-primary-foreground md:border-primary/30 md:text-primary md:hover:border-primary">Our story</a>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full bg-accent" aria-hidden />
            <img src="/don1.JPG" alt="Photo from our field work" fetchPriority="high"
              className="relative aspect-[4/3] w-full rounded-[3rem_1rem_3rem_1rem] object-cover shadow-2xl" />
          </div>
        </div>
        <Wave className="absolute bottom-0 h-20 w-full text-secondary" />
      </section>

      <section id="about" className="bg-secondary py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-4xl font-bold text-primary-deep">Who we are</h2>
          <p className="mt-5 text-lg text-muted-foreground">
            We started Orvella Cares after seeing the same gap over and over: organisations doing good work and people who wanted to help, never meeting. A student with talent but no fees. A mother with no one to teach her. A village with water a hundred metres away and no pump to bring it up.
          </p>
          <p className="mt-4 text-muted-foreground">
            So we built the bridge. You choose a cause and give what you can. We pass the money to the volunteers and partners on the ground who know the families by name, and we pay suppliers directly so it lands where it should. Then we come back and tell you what happened, with numbers and photos the families have agreed to share. That loop, gift to receipt, is the whole promise.
          </p>
          <ImpactStats />
        </div>
      </section>

      <section id="causes" className="relative py-24">
        <Wave className="absolute top-0 h-16 w-full rotate-180 text-secondary" />
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-bold text-primary-deep">Choose who you'd like to help</h2>
            <p className="mt-4 text-muted-foreground">Every cause here has people working on it every day, and one is a personal fight we are following closely. Pick the one closest to your heart and give what you can.</p>
          </div>
          <div className="mt-14 grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-3">
            {causes.map((c) => (
              <article key={c.id} className="group flex flex-col overflow-hidden rounded-[2rem] bg-card shadow-md ring-1 ring-border transition hover:-translate-y-1 hover:shadow-xl">
                <div className="overflow-hidden rounded-b-[2rem]">
                  <img src={c.image} alt={c.title} loading="lazy" width={1472} height={1104}
                    className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-6">
                  <h3 className="font-display text-base font-bold text-primary-deep sm:text-xl">{c.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground sm:text-base">{c.text}</p>
                  <Link to="/donate" search={{ cause: c.id }}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-deep sm:mt-5 sm:gap-2 sm:px-6 sm:py-3 sm:text-base">
                    <Heart className="h-4 w-4" /> Donate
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

      <footer className="relative mt-10 bg-primary-deep pt-20 pb-10 text-primary-foreground">
        <Wave className="absolute -top-px h-16 w-full rotate-180 text-background" />
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="font-display text-2xl">Orvella Cares</p>
          <p className="mt-2 opacity-80">We find the need. You bring the help. We both check the receipts.</p>
          <nav className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold">
            <a href="#about" className="opacity-80 transition hover:opacity-100">About</a>
            <a href="#causes" className="opacity-80 transition hover:opacity-100">Causes</a>
            <a href="#faq" className="opacity-80 transition hover:opacity-100">FAQ</a>
            <a href="#contact" className="opacity-80 transition hover:opacity-100">Contact</a>
            <Link to="/donate" search={{}} className="opacity-80 transition hover:opacity-100">Donate</Link>
          </nav>
          <p className="mt-6 text-sm opacity-60">© {new Date().getFullYear()} Orvella Cares</p>
        </div>
      </footer>
    </div>
  );
}
