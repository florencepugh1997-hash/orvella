import { Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import type { LegalDoc } from "@/lib/legal-content";
import { legalLinks, org } from "@/lib/site-content";

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <PageHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Legal</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">{doc.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{doc.effective}</p>
        <p className="mt-6 leading-relaxed text-muted-foreground">{doc.intro}</p>
        <div className="mt-8 space-y-8">
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-display text-xl font-bold text-foreground">{s.heading}</h2>
              <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground">
                {s.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-6 text-sm">
          {legalLinks.map((l) => (
            <Link key={l.to} to={l.to} className="font-semibold text-primary hover:underline">
              {l.label}
            </Link>
          ))}
          <a href={`mailto:${org.email}`} className="font-semibold text-primary hover:underline">
            {org.email}
          </a>
        </div>
      </main>
    </div>
  );
}