import { type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MobileNav } from "@/components/MobileNav";

export function PageHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4">
        <Link to="/">
          <img src="/orvellalogo.png" alt="Orvella Cares" className="h-12 w-auto" />
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden text-sm font-semibold text-primary hover:text-primary-deep sm:inline"
          >
            ← Back home
          </Link>
          <Link
            to="/donate"
            search={{}}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Donate
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

export function PageBody({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-foreground">{title}</h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-muted-foreground">
        {children}
      </div>
    </main>
  );
}