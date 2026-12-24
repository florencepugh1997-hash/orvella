import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { label: "About", href: "/about" },
  { label: "Causes", href: "/#causes" },
  { label: "Stories", href: "/stories" },
  { label: "Impact", href: "/impact" },
  { label: "Updates", href: "/updates" },
  { label: "Blog", href: "/blog" },
  { label: "Transparency", href: "/transparency" },
  { label: "Team", href: "/team" },
  { label: "Fundraise for us", href: "/fundraise" },
  { label: "Newsletter", href: "/newsletter" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative sm:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-foreground"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 -z-10 cursor-default bg-black/20"
          />
          <nav className="absolute right-0 top-full z-30 mt-2 w-56 rounded-2xl bg-card p-2 shadow-xl ring-1 ring-border">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-secondary hover:text-primary"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}