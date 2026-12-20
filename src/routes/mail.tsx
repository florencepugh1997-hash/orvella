import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Inbox, Reply, Search, Send, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { CONTACT_INBOX } from "@/lib/contact.functions";
import {
  adminDeleteMail,
  adminListMails,
  sendNewsletterEmail,
  sendReply,
} from "@/lib/mail.functions";

export const Route = createFileRoute("/mail")({
  head: () => ({
    meta: [{ title: "Mailbox: Orvella Cares" }, { name: "robots", content: "noindex" }],
  }),
  component: MailPage,
});

type MailRow = Awaited<ReturnType<typeof adminListMails>>[number];

const MAIL_DOMAIN = "orvellacares.org";
const inputCls = "mt-2 w-full rounded-lg border border-input bg-background px-4 py-3";

function statusClass(status: MailRow["status"]) {
  if (status === "logged") return "bg-secondary text-muted-foreground";
  return "bg-primary/15 text-primary-deep";
}

function MailCard({
  m,
  onReply,
  onDelete,
}: {
  m: MailRow;
  onReply: (m: MailRow) => void;
  onDelete: (id: string) => void;
}) {
  const [showHtml, setShowHtml] = useState(false);
  return (
    <article className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{m.subject}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {m.status === "received"
              ? `From: ${m.from ?? m.to.join(", ")}`
              : `To: ${m.to.join(", ")}${m.sender ? ` · sent as ${m.sender}` : ""}`}
            {" · "}
            {new Date(m.createdAt).toLocaleString()}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-0.5 text-xs font-bold ${statusClass(m.status)}`}
        >
          {m.status}
        </span>
      </div>
      <pre className="mt-4 whitespace-pre-wrap font-sans text-sm text-muted-foreground">
        {m.text}
      </pre>
      {m.html && (
        <button
          type="button"
          onClick={() => setShowHtml((v) => !v)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-deep"
        >
          {showHtml ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showHtml ? "Hide design preview" : "View design preview"}
        </button>
      )}
      {showHtml && m.html && (
        <iframe
          title={m.subject}
          srcDoc={m.html}
          className="mt-3 h-80 w-full rounded-lg border border-border bg-white"
        />
      )}
      <div className="mt-4 flex gap-4 border-t border-border pt-3 text-xs font-semibold">
        {m.status === "received" && m.from && (
          <button
            type="button"
            onClick={() => onReply(m)}
            className="inline-flex items-center gap-1 text-primary hover:text-primary-deep"
          >
            <Reply className="h-3.5 w-3.5" /> Reply
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(m.id)}
          className="inline-flex items-center gap-1 text-destructive hover:opacity-70"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>
    </article>
  );
}

function MailPage() {
  const [password, setPassword] = useState("");
  const [mails, setMails] = useState<MailRow[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"all" | "inbox" | "outbox">("all");
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState<"subscribers" | "custom">("subscribers");
  const [emails, setEmails] = useState("");
  const [fromLocal, setFromLocal] = useState("");
  const [replyTo, setReplyTo] = useState<MailRow | null>(null);
  const [sending, setSending] = useState(false);
  const [sentCount, setSentCount] = useState<number | null>(null);

  const load = async (pw: string) => {
    try {
      setMails(await adminListMails({ data: { password: pw } }));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open the mailbox.");
    }
  };

  const send = async () => {
    if (sending) return;
    if (!replyTo && (!subject.trim() || !message.trim())) return;
    if (replyTo && !message.trim()) return;
    setSending(true);
    setError("");
    try {
      if (replyTo) {
        await sendReply({
          data: {
            password,
            to: replyTo.from ?? CONTACT_INBOX,
            subject: subject.trim() || "Re: your message",
            message: message.trim(),
            fromLocal: fromLocal.trim() || undefined,
          },
        });
        setSentCount(1);
      } else {
        const r = await sendNewsletterEmail({
          data: {
            password,
            subject: subject.trim(),
            message: message.trim(),
            target,
            emails:
              target === "custom"
                ? emails
                    .split(/[\s,;]+/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                : undefined,
            fromLocal: fromLocal.trim() || undefined,
          },
        });
        setSentCount(r.sent);
      }
      setSubject("");
      setMessage("");
      setEmails("");
      setReplyTo(null);
      await load(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sending failed.");
    } finally {
      setSending(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this message? This cannot be undone.")) return;
    try {
      await adminDeleteMail({ data: { password, id } });
      await load(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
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
            Enter the admin password to open the inbox and the composer.
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className={inputCls}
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
  const delivered = outbox.filter((m) => m.status === "sent").length;
  const stored = outbox.filter((m) => m.status === "logged").length;
  const q = query.trim().toLowerCase();
  const matches = (m: MailRow) =>
    !q ||
    [m.subject, m.to.join(" "), m.from ?? "", m.sender ?? "", m.text].some((s) =>
      s.toLowerCase().includes(q),
    );
  const visible =
    tab === "inbox" ? inbox.filter(matches) : tab === "outbox" ? outbox.filter(matches) : mails.filter(matches);

  const tabs: { id: "all" | "inbox" | "outbox"; label: string; count: number }[] = [
    { id: "all", label: "All", count: mails.length },
    { id: "inbox", label: "Inbox", count: inbox.length },
    { id: "outbox", label: "Outbox", count: outbox.length },
  ];

  return (
    <div className="min-h-screen bg-background font-sans">
      <PageHeader />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Mailbox</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-foreground">
          Everything at @{MAIL_DOMAIN}
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          The inbox holds contact-form messages. The outbox holds donor thank-yous and campaign
          mail. Messages marked "logged" were stored instead of delivered because RESEND_API_KEY is
          not set yet.
        </p>

        <div className="mt-10 grid grid-cols-3 gap-6">
          <div className="border-t-2 border-primary pt-4">
            <div className="font-display text-2xl font-bold text-foreground md:text-3xl">
              {inbox.length}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">received</div>
          </div>
          <div className="border-t-2 border-primary pt-4">
            <div className="font-display text-2xl font-bold text-foreground md:text-3xl">
              {delivered}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">delivered</div>
          </div>
          <div className="border-t-2 border-primary pt-4">
            <div className="font-display text-2xl font-bold text-foreground md:text-3xl">
              {stored}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">stored (logged)</div>
          </div>
        </div>

        <section className="mt-12 rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border">
          <h2 className="font-display text-xl font-bold text-foreground">
            {replyTo ? `Reply to ${replyTo.from}` : "Write an email"}
          </h2>
          {replyTo ? (
            <p className="mt-2 text-sm text-muted-foreground">
              To: {replyTo.from} · Re: {replyTo.subject}
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              Send to everyone on the newsletter list, to specific addresses, or reply to an inbox
              message.
            </p>
          )}

          <label className="mt-4 block text-sm font-semibold">
            From
            <div className="mt-2 flex items-stretch">
              <input
                value={fromLocal}
                onChange={(e) => setFromLocal(e.target.value)}
                placeholder="any name, e.g. justin or donate"
                className="w-full rounded-l-lg border border-input bg-background px-4 py-3 focus:outline-none"
              />
              <span className="grid place-items-center rounded-r-lg border border-l-0 border-input bg-secondary px-4 text-sm font-semibold text-muted-foreground">
                @{MAIL_DOMAIN}
              </span>
            </div>
            <span className="mt-1 block text-xs font-normal text-muted-foreground">
              Leave empty to use the default sender from your settings.
            </span>
          </label>

          {!replyTo && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTarget("subscribers")}
                className={`rounded-lg border-2 px-4 py-3 text-sm font-semibold transition ${
                  target === "subscribers"
                    ? "border-primary bg-secondary"
                    : "border-border hover:border-primary"
                }`}
              >
                All newsletter subscribers
              </button>
              <button
                type="button"
                onClick={() => setTarget("custom")}
                className={`rounded-lg border-2 px-4 py-3 text-sm font-semibold transition ${
                  target === "custom" ? "border-primary bg-secondary" : "border-border hover:border-primary"
                }`}
              >
                Specific email addresses
              </button>
            </div>
          )}
          {target === "custom" && !replyTo && (
            <label className="mt-4 block text-sm font-semibold">
              Recipients (comma or line separated)
              <textarea
                value={emails}
                onChange={(e) => setEmails(e.target.value)}
                rows={3}
                placeholder={"friend@example.com\nanother@example.com"}
                className={inputCls}
              />
            </label>
          )}

          <label className="mt-4 block text-sm font-semibold">
            Subject
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              placeholder="A note from Orvella Cares"
              className={inputCls}
            />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Message
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={5000}
              rows={6}
              placeholder="Write your message here."
              className={inputCls}
            />
          </label>

          {sentCount !== null && (
            <p className="mt-3 text-sm font-semibold text-primary">
              {replyTo ? "Reply sent." : `Sent to ${sentCount} recipient${sentCount === 1 ? "" : "s"}.`}
            </p>
          )}
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => void send()}
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending…" : replyTo ? "Send reply" : "Send"}
            </button>
            {replyTo && (
              <button
                type="button"
                onClick={() => {
                  setReplyTo(null);
                  setSubject("");
                }}
                className="rounded-full border border-border px-6 py-3 font-semibold text-foreground transition hover:border-foreground"
              >
                Cancel reply
              </button>
            )}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject, address or body"
              className="w-full rounded-full border border-input bg-card py-3 pl-11 pr-4 text-sm"
            />
          </div>
          <div className="flex gap-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  tab === t.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-primary"
                }`}
              >
                {t.label} ({t.count})
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {visible.length === 0 && (
            <p className="rounded-2xl bg-card p-6 text-muted-foreground shadow-sm ring-1 ring-border">
              Nothing here matches. Messages land here as donations confirm and as contact-form
              messages arrive.
            </p>
          )}
          {visible.map((m) => (
            <MailCard
              key={m.id}
              m={m}
              onReply={(row) => {
                setReplyTo(row);
                setSubject(`Re: ${row.subject}`);
                setMessage("");
                setError("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onDelete={(id) => void remove(id)}
            />
          ))}
        </div>
      </main>
    </div>
  );
}