import { type ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function PageHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/">
          <img src="/orvellalogo.png" alt="Orvella Cares" className="h-12 w-auto" />
        </Link>
        <Link to="/" className="text-sm font-semibold text-primary hover:text-primary-deep">
          ← Back home
        </Link>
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