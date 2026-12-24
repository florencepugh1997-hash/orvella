import { Link } from "@tanstack/react-router";
import { legalLinks, org, socials } from "@/lib/site-content";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src="/orvellalogo.png" alt={org.name} className="h-10 w-auto" loading="lazy" />
          <p className="mt-4 text-sm text-muted-foreground">
            A nonprofit fighting for children, patients, families and elders. We find the need, you
            bring the help, and we both check the receipts.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-muted-foreground">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary"
              >
                {s.name}
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">Explore</p>
          <nav className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/about" className="hover:text-primary">About</Link>
            <Link to="/team" className="hover:text-primary">Team</Link>
            <Link to="/transparency" className="hover:text-primary">Transparency</Link>
            <Link to="/stories" className="hover:text-primary">Stories</Link>
            <Link to="/impact" className="hover:text-primary">Impact</Link>
            <Link to="/updates" className="hover:text-primary">Updates</Link>
            <Link to="/blog" className="hover:text-primary">Blog</Link>
            <Link to="/faq" className="hover:text-primary">FAQ</Link>
          </nav>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">Get involved</p>
          <nav className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/donate" search={{}} className="hover:text-primary">Donate</Link>
            <Link to="/fundraise" className="hover:text-primary">Fundraise for us</Link>
            <Link to="/newsletter" className="hover:text-primary">Newsletter</Link>
            <Link to="/contact" className="hover:text-primary">Contact</Link>
            <a href={`mailto:${org.email}`} className="hover:text-primary">{org.email}</a>
            <a href={org.whatsapp.url} target="_blank" rel="noreferrer" className="hover:text-primary">
              WhatsApp: {org.whatsapp.display}
            </a>
          </nav>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-foreground">Legal &amp; contact</p>
          <nav className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            {legalLinks.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-primary">
                {l.label}
              </Link>
            ))}
            <Link to="/contact" className="hover:text-primary">Contact us</Link>
          </nav>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            {org.name}
            <br />
            {org.address}
          </p>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted-foreground">
          © {new Date().getFullYear()} {org.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}