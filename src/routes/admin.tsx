import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { adminListDonations, adminSetStatus } from "@/lib/donations.functions";
import { causes } from "@/lib/causes";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin: Orvella Cares" }, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

type Row = Awaited<ReturnType<typeof adminListDonations>>[number];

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
  const [error, setError] = useState("");

  async function load(pw = password, f = filter) {
    setError("");
    try {
      setRows(await adminListDonations({ data: { password: pw, filter: f } }));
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

                      {r.txHash ?? r.providerRef ?? "n/a"}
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
