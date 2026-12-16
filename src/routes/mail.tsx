import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Inbox, Send } from "lucide-react";
import { CONTACT_INBOX } from "@/lib/contact.functions";
import { adminListMails, sendNewsletterEmail } from "@/lib/mail.functions";

export const Route = createFileRoute("/mail")({
  head: () => ({
    meta: [{ title: "Mailbox: Orvella Cares" }, { name: "robots", content: "noindex" }],
  }),
  component: MailPage,
});

type MailRow = Awaited<ReturnType<typeof adminListMails>>[number];

const inputCls = "mt-2 w-full rounded-lg border border-input bg-background px-4 py-3";

function MailPage() {
  const [password, setPassword] = useState("");
  const [mails, setMails] = useState<MailRow[] | null>(null);
  const [error, setError] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState<"subscribers" | "custom">("subscribers");
  const [emails, setEmails] = useState("");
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
    if (!subject.trim() || !message.trim() || sending) return;
    setSending(true);
    setError("");
    try {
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
        },
      });
      setSentCount(r.sent);
      setSubject("");
      setMessage("");
      if (target === "custom") setEmails("");
      await load(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sending failed.");
    } finally {
      setSending(false);
    }
  };

  if (!mails) {
    return (
      <div className="grid min-h-screen place-items-center bg-secondary px-6 font-sans">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(password);
          }}
          className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border"
        >
          <Inbox className="h-8 w-8 text-primary" />
          <h1 className="mt-3 font-display text-2xl font-bold text-primary-deep">Mailbox</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the admin password to open the outbox and the newsletter composer.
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
          <Link to="/" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
        </form>
      </div>
    );
  }

  const inbox = mails.filter((m) => m.status === "received");
  const outbox = mails.filter((m) => m.status !== "received");

  return (
    <div className="min-h-screen bg-secondary px-6 py-10 font-sans">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between">
          <Link to="/">
            <img src="/orvellalogo.png" alt="Orvella Cares" className="h-12 w-auto" />
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
        </header>

        <h1 className="mt-8 font-display text-2xl font-bold text-primary-deep">Mailbox</h1>
        <p className="mt-2 text-muted-foreground">
          Every thank-you note and newsletter message lives here. Messages marked "logged" were
          stored instead of delivered because RESEND_API_KEY is not set in .env yet.
        </p>

        <section className="mt-8 rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border">
          <h2 className="font-display text-lg font-bold text-primary-deep">Write an email</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Send to everyone on the newsletter list, or to specific email addresses.
          </p>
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
          {target === "custom" && (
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
              placeholder="Write your message here. It goes to everyone on the newsletter list."
              className={inputCls}
            />
          </label>
          {sentCount !== null && (
            <p className="mt-3 text-sm font-semibold text-primary">
              Sent to {sentCount} subscriber{sentCount === 1 ? "" : "s"}.
            </p>
          )}
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          <button
            type="button"
            onClick={() => void send()}
            disabled={sending || !subject.trim() || !message.trim()}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep disabled:opacity-60"
          >
            <Send className="h-4 w-4" />{" "}
            {sending
              ? "Sending…"
              : target === "subscribers"
                ? "Send to all subscribers"
                : "Send to these addresses"}
          </button>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-lg font-bold text-primary-deep">
            Inbox ({CONTACT_INBOX})
          </h2>
          <div className="mt-4 space-y-3">
            {inbox.length === 0 && (
              <p className="rounded-lg bg-card p-6 text-muted-foreground shadow-sm ring-1 ring-border">
                No contact messages yet. Anything sent through the contact form on the home page
                lands here.
              </p>
            )}
            {inbox.map((m) => (
              <details key={m.id} className="rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
                <summary className="cursor-pointer list-none">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-primary-deep">{m.subject}</span>
                    <span className="shrink-0 rounded-full bg-primary/15 px-3 py-0.5 text-xs font-bold text-primary-deep">
                      received
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    From: {m.from ?? m.to.join(", ")} · {new Date(m.createdAt).toLocaleString()}
                  </p>
                </summary>
                <pre className="mt-4 whitespace-pre-wrap font-sans text-sm text-muted-foreground">
                  {m.text}
                </pre>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-lg font-bold text-primary-deep">Outbox</h2>
          <div className="mt-4 space-y-3">
            {outbox.length === 0 && (
              <p className="rounded-lg bg-card p-6 text-muted-foreground shadow-sm ring-1 ring-border">
                Nothing here yet. Confirmation emails appear here as soon as donations are confirmed.
              </p>
            )}
            {outbox.map((m) => (
              <details key={m.id} className="rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
                <summary className="cursor-pointer list-none">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-primary-deep">{m.subject}</span>
                    <span
                      className={`shrink-0 rounded-full px-3 py-0.5 text-xs font-bold ${
                        m.status === "sent"
                          ? "bg-primary/15 text-primary-deep"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    To: {m.to.join(", ")} · {new Date(m.createdAt).toLocaleString()}
                  </p>
                </summary>
                <pre className="mt-4 whitespace-pre-wrap font-sans text-sm text-muted-foreground">
                  {m.text}
                </pre>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}