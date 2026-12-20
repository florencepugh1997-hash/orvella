import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Inbox, Menu, PenSquare, Reply, Search, Send, Trash2, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  adminDeleteMail,
  adminListMails,
  sendNewsletterEmail,
} from "@/lib/mail.functions";

export const Route = createFileRoute("/mail")({
  head: () => ({
    meta: [{ title: "Mailbox: Orvella Cares" }, { name: "robots", content: "noindex" }],
  }),
  component: MailPage,
});

type MailRow = Awaited<ReturnType<typeof adminListMails>>[number];

const MAIL_DOMAIN = "orvellacares.org";

type Compose = {
  open: boolean;
  to: string;
  subject: string;
  message: string;
  fromLocal: string;
  target: "subscribers" | "custom";
};

function snippet(m: MailRow) {
  const flat = m.text.replace(/\s+/g, " ").trim();
  return flat.length > 110 ? `${flat.slice(0, 110)}…` : flat;
}

function addressLine(m: MailRow) {
  if (m.status === "received") return m.from ?? m.to.join(", ");
  return `To: ${m.to.join(", ")}${m.sender ? ` · as ${m.sender}` : ""}`;
}

function MailPage() {
  const [password, setPassword] = useState("");
  const [mails, setMails] = useState<MailRow[] | null>(null);
  const [error, setError] = useState("");
  const [folder, setFolder] = useState<"inbox" | "outbox">("inbox");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [compose, setCompose] = useState<Compose | null>(null);
  const [sending, setSending] = useState(false);

  const load = async (pw: string) => {
    try {
      setMails(await adminListMails({ data: { password: pw } }));
      setError("");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : String(e) || "Could not open the mailbox.");
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this message? This cannot be undone.")) return;
    try {
      await adminDeleteMail({ data: { password, id } });
      setSelectedId((cur) => (cur === id ? null : cur));
      await load(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  };

  const send = async () => {
    if (!compose || sending) return;
    if (!compose.subject.trim() || !compose.message.trim()) return;
    if (compose.target === "custom" && !compose.to.trim()) return;
    setSending(true);
    setError("");
    try {
      const r = await sendNewsletterEmail({
        data: {
          password,
          subject: compose.subject.trim(),
          message: compose.message.trim(),
          target: compose.target,
          emails:
            compose.target === "custom"
              ? compose.to
                  .split(/[\s,;]+/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              : undefined,
          fromLocal: compose.fromLocal.trim() || undefined,
        },
      });
      setNotice(`Sent to ${r.sent} recipient${r.sent === 1 ? "" : "s"}.`);
      setCompose(null);
      await load(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sending failed.");
    } finally {
      setSending(false);
    }
  };

  if (!mails) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-6 font-sans">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(password);
          }}
          className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border"
        >
          <Inbox className="h-8 w-8 text-primary" />
          <h1 className="mt-3 font-display text-2xl font-bold text-foreground">Mailbox</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the admin password to open your inbox.
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="mt-4 w-full rounded-lg border border-input bg-background px-4 py-3"
          />
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep"
          >
            Open mailbox
          </button>
        </form>
      </div>
    );
  }

  const inbox = mails.filter((m) => m.status === "received");
  const outbox = mails.filter((m) => m.status !== "received");
  const q = query.trim().toLowerCase();
  const matches = (m: MailRow) =>
    !q ||
    [m.subject, m.to.join(" "), m.from ?? "", m.sender ?? "", m.text].some((s) =>
      s.toLowerCase().includes(q),
    );
  const folderMails = (folder === "inbox" ? inbox : outbox).filter(matches);
  const selected = mails.find((m) => m.id === selectedId) ?? null;

  const openReply = (m: MailRow) => {
    setCompose({
      open: true,
      to: m.from ?? "",
      subject: `Re: ${m.subject}`,
      message: "",
      fromLocal: "",
      target: "custom",
    });
  };

  const folders = [
    { id: "inbox" as const, label: "Inbox", count: inbox.length },
    { id: "outbox" as const, label: "Sent", count: outbox.length },
  ];

  return (
    <div className="flex h-screen flex-col bg-background font-sans text-foreground">
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-4 py-3">
        <Link to="/" className="shrink-0">
          <img src="/orvellalogo.png" alt="Orvella Cares" className="h-9 w-auto" />
        </Link>
        <div className="relative shrink-0 sm:hidden">
          <button
            type="button"
            aria-label="Folders"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-lg border border-border p-2 text-foreground"
          >
            <Menu className="h-5 w-5" />
          </button>
          {menuOpen && (
            <div className="absolute left-0 top-full z-30 mt-2 w-44 rounded-xl bg-card p-2 shadow-lg ring-1 ring-border">
              {folders.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFolder(f.id);
                    setSelectedId(null);
                    setMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold ${
                    folder === f.id
                      ? "bg-secondary text-primary"
                      : "text-muted-foreground hover:bg-secondary/60"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="text-xs">{f.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mail"
            className="w-full rounded-full border border-input bg-background py-2.5 pl-11 pr-4 text-sm outline-none focus:border-primary"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            setCompose({
              open: true,
              to: "",
              subject: "",
              message: "",
              fromLocal: "",
              target: "subscribers",
            })
          }
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-deep"
        >
          <PenSquare className="h-4 w-4" /> Compose
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-52 shrink-0 flex-col border-r border-border bg-card px-3 py-4 sm:flex">
          {folders.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFolder(f.id);
                setSelectedId(null);
              }}
              className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                folder === f.id
                  ? "bg-secondary text-primary"
                  : "text-muted-foreground hover:bg-secondary/60"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Inbox className="h-4 w-4" /> {f.label}
              </span>
              <span className="text-xs font-bold">{f.count}</span>
            </button>
          ))}
          <p className="mt-auto px-3 text-xs leading-relaxed text-muted-foreground">
            "logged" means stored but not delivered yet: add RESEND_API_KEY to start sending for
            real.
          </p>
        </aside>

        <section
          className={`w-full shrink-0 flex-col overflow-y-auto border-r border-border sm:w-96 ${
            selected ? "hidden sm:flex" : "flex"
          }`}
        >
          {notice && (
            <p className="border-b border-border bg-secondary px-4 py-2 text-xs font-semibold text-primary">
              {notice}
            </p>
          )}
          {folderMails.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">
              {q ? "No messages match your search." : "This folder is empty."}
            </p>
          )}
          {folderMails.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`border-b border-border px-4 py-3 text-left transition hover:bg-secondary/50 ${
                selectedId === m.id ? "bg-secondary/70" : "bg-card"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold">{addressLine(m)}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(m.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-0.5 truncate text-sm text-foreground">{m.subject}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{snippet(m)}</p>
            </button>
          ))}
        </section>

        <section
          className={`min-w-0 flex-1 flex-col overflow-y-auto ${
            selected ? "flex" : "hidden sm:flex"
          }`}
        >
          {selected ? (
            <div className="flex h-full flex-col">
              <div className="flex items-center gap-3 border-b border-border bg-card px-5 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary sm:hidden"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <h2 className="min-w-0 flex-1 truncate font-display text-lg font-bold">
                  {selected.subject}
                </h2>
                <button
                  type="button"
                  onClick={() => openReply(selected)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:border-primary"
                >
                  <Reply className="h-3.5 w-3.5" /> Reply
                </button>
                <button
                  type="button"
                  onClick={() => void remove(selected.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-semibold text-destructive transition hover:border-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <p className="text-sm text-muted-foreground">
                  {addressLine(selected)} · {new Date(selected.createdAt).toLocaleString()} ·{" "}
                  <span className="font-semibold text-primary">{selected.status}</span>
                </p>
                <pre className="mt-5 whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground">
                  {selected.text}
                </pre>
                {selected.html && (
                  <details className="mt-5">
                    <summary className="cursor-pointer text-xs font-semibold text-primary">
                      View design preview
                    </summary>
                    <iframe
                      title={selected.subject}
                      srcDoc={selected.html}
                      className="mt-3 h-96 w-full rounded-lg border border-border bg-white"
                    />
                  </details>
                )}
              </div>
            </div>
          ) : (
            <div className="grid flex-1 place-items-center p-10 text-center text-muted-foreground">
              <div>
                <Inbox className="mx-auto h-10 w-10 text-primary/40" />
                <p className="mt-3 text-sm">Select a message to read it here.</p>
              </div>
            </div>
          )}
        </section>
      </div>

      {compose && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-xl ring-1 ring-border">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Compose</h2>
              <button
                type="button"
                onClick={() => setCompose(null)}
                aria-label="Close compose"
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setCompose({ ...compose, target: "subscribers" })}
                className={`rounded-lg border-2 px-4 py-2.5 text-sm font-semibold transition ${
                  compose.target === "subscribers"
                    ? "border-primary bg-secondary"
                    : "border-border hover:border-primary"
                }`}
              >
                All subscribers
              </button>
              <button
                type="button"
                onClick={() => setCompose({ ...compose, target: "custom" })}
                className={`rounded-lg border-2 px-4 py-2.5 text-sm font-semibold transition ${
                  compose.target === "custom" ? "border-primary bg-secondary" : "border-border hover:border-primary"
                }`}
              >
                Specific address
              </button>
            </div>

            {compose.target === "custom" && (
              <label className="mt-4 block text-sm font-semibold">
                To
                <input
                  value={compose.to}
                  onChange={(e) => setCompose({ ...compose, to: e.target.value })}
                  placeholder="friend@example.com, another@example.com"
                  className="mt-2 w-full rounded-lg border border-input bg-background px-4 py-3"
                />
              </label>
            )}

            <label className="mt-4 block text-sm font-semibold">
              From
              <div className="mt-2 flex items-stretch">
                <input
                  value={compose.fromLocal}
                  onChange={(e) => setCompose({ ...compose, fromLocal: e.target.value })}
                  placeholder="any name, e.g. justin"
                  className="w-full rounded-l-lg border border-input bg-background px-4 py-3"
                />
                <span className="grid place-items-center rounded-r-lg border border-l-0 border-input bg-secondary px-4 text-sm font-semibold text-muted-foreground">
                  @{MAIL_DOMAIN}
                </span>
              </div>
            </label>

            <label className="mt-4 block text-sm font-semibold">
              Subject
              <input
                value={compose.subject}
                onChange={(e) => setCompose({ ...compose, subject: e.target.value })}
                className="mt-2 w-full rounded-lg border border-input bg-background px-4 py-3"
              />
            </label>
            <label className="mt-4 block text-sm font-semibold">
              Message
              <textarea
                value={compose.message}
                onChange={(e) => setCompose({ ...compose, message: e.target.value })}
                rows={7}
                className="mt-2 w-full rounded-lg border border-input bg-background px-4 py-3"
              />
            </label>

            {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => void send()}
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep disabled:opacity-60"
              >
                <Send className="h-4 w-4" /> {sending ? "Sending…" : "Send"}
              </button>
              <button
                type="button"
                onClick={() => setCompose(null)}
                className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}