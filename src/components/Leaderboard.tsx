import { Crown } from "lucide-react";

const donors = [
  { name: "Margaret Chen", country: "United States", total: 812_000 },
  { name: "Wei Zhang", country: "China", total: 745_000 },
  { name: "Hannah Weiss", country: "Germany", total: 668_000 },
  { name: "Min-jun Park", country: "South Korea", total: 590_000 },
  { name: "Sofia Almeida", country: "Brazil", total: 515_000 },
  { name: "Liam O'Connor", country: "Ireland", total: 462_000 },
  { name: "Yuki Tanaka", country: "Japan", total: 410_000 },
  { name: "Elena Rossi", country: "Italy", total: 358_000 },
  { name: "Omar Haddad", country: "Jordan", total: 305_000 },
  { name: "Grace Wanjiru", country: "Kenya", total: 264_000 },
];

function crownClass(rank: number) {
  if (rank === 1) return "text-gold fill-gold";
  if (rank === 2) return "text-silver fill-silver";
  if (rank === 3) return "text-bronze fill-bronze";
  return "text-leaf fill-leaf/40";
}

function initials(name: string) {
  return name.split(" ").map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();
}

function fmt(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${n.toLocaleString()}`;
}

export function Leaderboard() {
  const podium = donors.slice(0, 3);
  const rest = donors.slice(3);
  const order = [1, 0, 2];

  return (
    <section id="leaderboard" className="bg-secondary py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Top givers</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground">Our Top 10 Givers</h2>
          <p className="mt-4 text-muted-foreground">A heartfelt thank you to the generous hearts leading the way.</p>
        </div>
        <div className="mt-14 grid grid-cols-3 items-end gap-4">
          {order.map((i) => {
            const d = podium[i];
            if (!d) return <div key={i} />;
            const rank = i + 1;
            return (
              <div key={rank} className={`flex flex-col items-center rounded-2xl bg-card p-5 text-center shadow-sm ring-1 ring-border ${rank === 1 ? "pb-10 pt-8" : ""}`}>
                <Crown className={`${rank === 1 ? "h-12 w-12" : "h-9 w-9"} ${crownClass(rank)}`} aria-label={`Rank ${rank}`} />
                <div className={`mt-2 grid place-items-center rounded-full bg-primary font-bold text-primary-foreground ring-4 ${rank === 1 ? "h-20 w-20 text-2xl ring-gold" : rank === 2 ? "h-16 w-16 text-xl ring-silver" : "h-16 w-16 text-xl ring-bronze"}`}>
                  {initials(d.name)}
                </div>
                <p className="mt-3 font-display text-base font-bold text-primary-deep">{d.name}</p>
                <p className="text-xs text-muted-foreground">{d.country}</p>
                <p className="text-sm font-semibold text-primary">{fmt(d.total)}</p>
                <span className="mt-2 rounded-full bg-secondary px-3 py-0.5 text-xs font-bold text-primary-deep">#{rank}</span>
              </div>
            );
          })}
        </div>
        <ol className="mt-6 space-y-3">
          {rest.map((d, i) => {
            const rank = i + 4;
            return (
              <li key={rank} className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg bg-card px-5 py-3 shadow-sm ring-1 ring-border">
                <span className="w-6 text-center font-bold text-muted-foreground">{rank}</span>
                <div className="relative">
                  <Crown className={`absolute -top-3 left-1/2 h-4 w-4 -translate-x-1/2 ${crownClass(rank)}`} aria-hidden />
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-accent text-sm font-bold text-primary-deep">{initials(d.name)}</div>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{d.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{d.country}</p>
                </div>
                <span className="font-semibold text-primary">{fmt(d.total)}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}