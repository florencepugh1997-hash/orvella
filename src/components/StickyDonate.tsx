import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";

export function StickyDonate() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden">
      <Link
        to="/donate"
        search={{}}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary-deep"
      >
        <Heart className="h-4 w-4" /> Donate now
      </Link>
    </div>
  );
}