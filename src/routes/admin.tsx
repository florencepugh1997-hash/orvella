import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { adminGetSiteStats } from "@/lib/analytics.functions";
import { adminListDonations, adminSetStatus } from "@/lib/donations.functions";
import { causes } from "@/lib/causes";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin: Orvella Cares" }, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

type Row = Awaited<ReturnType<typeof adminListDonations>>[number];
type Stats = Awaited<ReturnType<typeof adminGetSiteStats>>;

const statusColor: Record<string, string> = {
  confirmed: "bg-primary/15 text-primary-deep",
  awaiting_review: "bg-amber-100 text-amber-800",
  awaiting_confirmation: "bg-sky-100 text-sky-800",
  pending: "bg-muted text-muted-foreground",
  failed: "bg-destructive/10 text-destructive",
};

function Admin() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [filter, setFilter] = useState<"review" | "all">("review");
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  async function load(pw = password, f = filter) {
    setError("");
    try {
      setRows(await adminListDonations({ data: { password: pw, filter: f } }));
      setStats(await adminGetSiteStats({ data: { password: pw } }));
      setAuthed(true);
      sessionStorage.setItem("orvella-admin", pw);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
      setAuthed(false);
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("orvella-admin");
    if (saved) {
      setPassword(saved);
      void load(saved);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function setStatus(r: Row, status: "confirmed" | "failed") {
    let receivedUsd: number | undefined;
    if (status === "confirmed") {
      const v = prompt("Amount received in USD:", String(r.receivedUsd ?? r.pledgedUsd));
      if (v === null) return;
      receivedUsd = Number(v);
      if (!Number.isFinite(receivedUsd) || receivedUsd < 0) return alert("Enter a valid number");
    } else if (!confirm(`Mark ${r.donorName}'s donation as not received?`)) return;
    try {
      await adminSetStatus({ data: { password, id: r.id, status, receivedUsd } });
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    }
  }

  if (!authed) {
    return (
      <div className="grid min-h-screen place-items-center bg-secondary px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load();
          }}
          className="w-full max-w-sm space-y-4 rounded-xl bg-card p-8 shadow-sm ring-1 ring-border"
        >
          <h1 className="font-display text-2xl font-bold text-primary-deep">Admin</h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-2xl border border-input bg-background px-4 py-3"
            autoFocus
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground">
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold text-primary-deep">Donations</h1>
          <div className="flex gap-2 text-sm font-semibold">
            {(["review", "all"] as const).map((f) => (
              <button
                key={f}
                onClick={() => {
                  setFilter(f);
                  void load(password, f);
                }}
                className={`rounded-full px-4 py-2 ${filter === f ? "bg-primary text-primary-foreground" : "bg-card"}`}
              >
                {f === "review" ? "Needs checking" : "All (latest 200)"}
              </button>
            ))}
            <Link to="/" className="rounded-full bg-card px-4 py-2">
              Site
            </Link>
          </div>
        </div>
        {stats && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-bold text-primary-deep">Site analytics</h2>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <div className="rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="font-display text-3xl font-bold text-primary">
                      {stats.views}
                    </div>
                    <div className="mt-1 text-sm text-muted-foreground">page views</div>
                  </div>
                  <div>
                    <div className="font-display text-3xl font-bold text-primary">
                      {stats.visitors}
                    </div>
                    <div className="mt-1 text-sm text-muted-foreground">unique visitors</div>
                  </div>
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Last 7 days
                </p>
                <div className="mt-2 flex items-end gap-1">
                  {stats.daily.length === 0 && (
                    <span className="text-sm text-muted-foreground">No visits recorded yet.</span>
                  )}
                  {stats.daily.map((d) => {
                    const max = Math.max(...stats.daily.map((x) => x.count), 1);
                    return (
                      <div key={d.day} className="flex-1" title={`${d.day}: ${d.count}`}>
                        <div
                          className="rounded-t bg-primary/70"
                          style={{ height: `${Math.max(4, (d.count / max) * 48)}px` }}
                        />
                        <div className="mt-1 text-center text-[10px] text-muted-foreground">
                          {d.day.slice(5)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
                <h3 className="text-sm font-bold text-foreground">Where they are</h3>
                {stats.countries.length === 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">No countries recorded yet.</p>
                )}
                <ul className="mt-3 space-y-2">
                  {stats.countries.map((c) => (
                    <li key={c.country} className="flex items-center gap-3 text-sm">
                      <span className="w-10 font-semibold">{c.country}</span>
                      <span className="h-2 flex-1 rounded-full bg-secondary">
                        <span
                          className="block h-2 rounded-full bg-primary"
                          style={{
                            width: `${(c.count / Math.max(stats.countries[0]?.count ?? 1, 1)) * 100}%`,
                          }}
                        />
                      </span>
                      <span className="w-8 text-right text-muted-foreground">{c.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
                <h3 className="text-sm font-bold text-foreground">Most viewed pages</h3>
                <ul className="mt-3 space-y-1 text-sm">
                  {stats.topPages.map((p) => (
                    <li key={p.path} className="flex justify-between gap-3">
                      <span className="truncate font-mono text-xs">{p.path}</span>
                      <span className="text-muted-foreground">{p.count}</span>
                    </li>
                  ))}
                  {stats.topPages.length === 0 && (
                    <p className="text-sm text-muted-foreground">Nothing yet.</p>
                  )}
                </ul>
              </div>
              <div className="rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
                <h3 className="text-sm font-bold text-foreground">How this is counted</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Page loads only: static assets, the admin page and the mailbox are excluded.
                  Country comes from your hosting edge headers (Vercel or Cloudflare). Visitors are
                  counted by hashed IP, never raw addresses, and the mailbox lives on the mail
                  subdomain only.
                </p>
              </div>
            </div>
          </section>
        )}
        {rows.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground">Nothing here right now.</p>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-lg bg-card shadow-sm ring-1 ring-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-muted-foreground">
                <tr>
                  {[
                    "Date",
                    "Donor",
                    "Cause",
                    "Method",
                    "Pledged",
                    "Received",
                    "Reference",
                    "Status",
                    "",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b last:border-0 align-top">
                    <td className="whitespace-nowrap px-4 py-3">
                      {new Date(r.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{r.donorName}</div>
                      <div className="text-muted-foreground">{r.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      {causes.find((c) => c.id === r.causeId)?.title ?? r.causeId}
                    </td>
                    <td className="px-4 py-3">
                      {r.method}
                      {r.coin ? ` · ${r.coin} (${r.network})` : ""}
                      {r.giftCardProvider ? ` · ${r.giftCardProvider}` : ""}
                    </td>
                    <td className="px-4 py-3">${r.pledgedUsd}</td>
                    <td className="px-4 py-3">
                      {r.receivedUsd != null ? `$${r.receivedUsd}` : "n/a"}
                      {r.cryptoAmount ? (
                        <div className="text-muted-foreground">
                          {r.cryptoAmount} {r.coin}
                        </div>
                      ) : null}
                    </td>
                    <td className="max-w-[16rem] break-all px-4 py-3 font-mono text-xs">
                      {r.method === "giftcard" ? (
                        <div className="space-y-1 font-sans">
                          {r.giftCardCode && (
                            <div className="select-all font-mono">{r.giftCardCode}</div>
                          )}
                          {r.giftCardImage ? (
                            <a href={r.giftCardImage} target="_blank" rel="noreferrer" className="inline-block">
                              <img
                                src={r.giftCardImage}
                                alt="Gift card"
                                className="h-24 rounded border border-border object-contain"
                              />
                              <span className="mt-1 block text-xs font-semibold text-primary underline">
                                Open photo
                              </span>
                            </a>
                          ) : (
                            <span className="text-muted-foreground">No photo</span>
                          )}
                        </div>
                      ) : (
                        (r.txHash ?? r.providerRef ?? "n/a")
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-bold ${statusColor[r.status] ?? ""}`}
                      >
                        {r.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {r.status !== "confirmed" && (
                        <button
                          onClick={() => void setStatus(r, "confirmed")}
                          className="mr-2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                        >
                          Confirm
                        </button>
                      )}
                      {r.status !== "failed" && r.status !== "confirmed" && (
                        <button
                          onClick={() => void setStatus(r, "failed")}
                          className="rounded-full bg-muted px-3 py-1 text-xs font-semibold"
                        >
                          Not received
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
