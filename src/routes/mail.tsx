import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Archive,
  ArrowLeft,
  Check,
  FileText,
  Inbox,
  Mail,
  MailOpen,
  Menu,
  PenSquare,
  Reply,
  RotateCcw,
  Search,
  Send,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  adminCountSubscribers,
  adminDeleteMail,
  adminListMails,
  adminUpdateMail,
  saveDraft,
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
const SESSION_KEY = "orvella-mail-session";
const TWO_HOURS = 2 * 60 * 60 * 1000;

// Session lives in localStorage so a refresh never asks for the password
// again. It expires after two hours without interaction, except when the
// mailbox runs installed as an app on the home screen, where the first
// login sticks.
function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

function readSession(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { password: string; lastActive: number };
    if (isStandalone()) return parsed.password;
    if (Date.now() - parsed.lastActive < TWO_HOURS) return parsed.password;
    localStorage.removeItem(SESSION_KEY);
    return null;
  } catch {
    return null;
  }
}

function touchSession(password: string) {
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ password, lastActive: Date.now() }),
    );
  } catch {
    // storage unavailable: stay logged in for this page only
  }
}

function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

const VIEWS = [
  { id: "all", label: "All mail", icon: Mail },
  { id: "unread", label: "Unread", icon: MailOpen },
  { id: "starred", label: "Starred", icon: Star },
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "sent", label: "Sent", icon: Send },
  { id: "drafts", label: "Drafts", icon: FileText },
  { id: "archive", label: "Archive", icon: Archive },
  { id: "bin", label: "Bin", icon: Trash2 },
] as const;

type View = (typeof VIEWS)[number]["id"];

const LABELS = [
  { id: "red", cls: "bg-red-500" },
  { id: "amber", cls: "bg-amber-500" },
  { id: "emerald", cls: "bg-emerald-500" },
  { id: "sky", cls: "bg-sky-500" },
  { id: "violet", cls: "bg-violet-500" },
  { id: "rose", cls: "bg-rose-500" },
];

type Compose = {
  open: boolean;
  to: string;
  subject: string;
  message: string;
  fromLocal: string;
  target: "subscribers" | "custom";
  draftId?: string;
};

function defaultFolder(m: MailRow) {
  if (m.folder) return m.folder;
  if (m.status === "received") return "inbox";
  if (m.status === "draft") return "drafts";
  return "sent";
}

function inView(m: MailRow, v: View) {
  const folder = defaultFolder(m);
  if (v === "all") return folder !== "bin";
  if (v === "unread") return folder !== "bin" && m.status === "received" && !m.read;
  if (v === "starred") return m.starred;
  if (v === "bin") return folder === "bin";
  return folder === v;
}

// Make links inside received HTML open in a new tab so a sandboxed iframe can
// never navigate the mailbox itself away, and force desktop-designed emails
// (fixed-width tables, wide images) to fit the device width instead of being
// cut off.
const FIT_STYLE =
  "<style>html,body{margin:0;padding:0}body{padding:12px!important}*{max-width:100%!important;box-sizing:border-box!important}img{height:auto!important}table{max-width:100%!important}td,th{word-break:break-word}</style>";

function renderableHtml(html: string) {
  const withLinks = html.replace(/<a\s([^>]*)>/gi, (whole, attrs: string) =>
    /target=/i.test(attrs) ? whole : `<a ${attrs} target="_blank" rel="noopener noreferrer">`,
  );
  return /<head[^>]*>/i.test(withLinks)
    ? withLinks.replace(/<head[^>]*>/i, (m) => `${m}${FIT_STYLE}`)
    : `${FIT_STYLE}${withLinks}`;
}

function snippet(m: MailRow) {
  const flat = m.text.replace(/\s+/g, " ").trim();
  return flat.length > 110 ? `${flat.slice(0, 110)}…` : flat;
}

function addressLine(m: MailRow) {
  if (m.status === "received") return m.from ?? m.to.join(", ");
  if (m.status === "draft") return m.to.length ? `To: ${m.to.join(", ")}` : "Draft";
  return `To: ${m.to.join(", ")}${m.sender ? ` · as ${m.sender}` : ""}`;
}

function MailPage() {
  const [password, setPassword] = useState("");
  const [mails, setMails] = useState<MailRow[] | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<View>("inbox");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [compose, setCompose] = useState<Compose | null>(null);
  const [subscriberCount, setSubscriberCount] = useState<number | null>(null);

  const load = async (pw: string) => {
    try {
      const [list, subs] = await Promise.all([
        adminListMails({ data: { password: pw } }),
        adminCountSubscribers({ data: { password: pw } }),
      ]);
      setMails(list);
      setSubscriberCount(subs.count);
      setError("");
      touchSession(pw);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : String(e) || "Could not open the mailbox.");
    }
  };

  const passwordRef = useRef(password);
  useEffect(() => {
    passwordRef.current = password;
  }, [password]);

  useEffect(() => {
    const saved = readSession();
    if (saved) {
      setPassword(saved);
      void load(saved);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Track interaction so the two-hour idle rule can expire the session, and
  // extend it whenever the device is actually in use.
  const lastInteraction = useRef(Date.now());
  const lastTouch = useRef(0);
  useEffect(() => {
    const mark = () => {
      const now = Date.now();
      lastInteraction.current = now;
      if (passwordRef.current && now - lastTouch.current > 60_000) {
        lastTouch.current = now;
        touchSession(passwordRef.current);
      }
    };
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    for (const ev of events) window.addEventListener(ev, mark, { passive: true });
    return () => {
      for (const ev of events) window.removeEventListener(ev, mark);
    };
  }, []);

  useEffect(() => {
    if (!mails) return;
    const t = window.setInterval(() => {
      if (Date.now() - lastInteraction.current > TWO_HOURS) {
        clearSession();
        setMails(null);
        setSelectedId(null);
      }
    }, 60_000);
    return () => window.clearInterval(t);
  }, [mails]);

  const patch = (id: string, p: { read?: boolean; starred?: boolean; folder?: MailRow["folder"]; labels?: string[] }) => {
    setMails((cur) => cur?.map((x) => (x.id === id ? { ...x, ...p, folder: p.folder ?? x.folder } : x)) ?? null);
    void adminUpdateMail({ data: { password, id, patch: p } }).catch((e) => {
      console.error(e);
      setError(e instanceof Error ? e.message : "Could not save the change.");
    });
  };

  const toggleLabel = (m: MailRow, label: string) => {
    const has = m.labels.includes(label);
    const labels = has
      ? m.labels.filter((l) => l !== label)
      : [...m.labels, label].slice(0, 3);
    patch(m.id, { labels });
  };

  // Push a history entry on mobile so the iOS swipe-back gesture returns to
  // the list instead of leaving the mailbox.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      setSelectedId((e.state as { sid?: string } | null)?.sid ?? null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const isMobile = () => window.matchMedia("(max-width: 639px)").matches;

  const [flashId, setFlashId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [showHtml, setShowHtml] = useState(true);
  useEffect(() => {
    setShowHtml(true);
  }, [selectedId]);
  const [selectMode, setSelectMode] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const pressTimer = useRef<number | null>(null);
  const pressStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const suppressClick = useRef(0);

  const clearPress = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const startPress = (id: string, x: number, y: number) => {
    clearPress();
    pressStart.current = { x, y };
    pressTimer.current = window.setTimeout(() => {
      // Swallow the click that follows a long-press so the row doesn't
      // immediately toggle itself back off.
      suppressClick.current = Date.now() + 800;
      setSelectMode(true);
      setSelection([id]);
    }, 450);
  };

  const toggleSelect = (id: string) => {
    setSelection((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );
  };

  const exitSelect = () => {
    clearPress();
    setSelectMode(false);
    setSelection([]);
  };

  const applyBulk = async (
    make: (m: MailRow) => {
      read?: boolean;
      folder?: "inbox" | "sent" | "drafts" | "archive" | "bin";
    },
  ) => {
    if (selection.length === 0) return;
    const chosen = mails?.filter((x) => selection.includes(x.id)) ?? [];
    try {
      await Promise.all(
        chosen.map((x) =>
          adminUpdateMail({ data: { password, id: x.id, patch: make(x) } }),
        ),
      );
      setMails(
        (cur) =>
          cur?.map((x) => {
            if (!selection.includes(x.id)) return x;
            const p = make(x);
            return { ...x, ...p, folder: p.folder ?? x.folder };
          }) ?? null,
      );
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Could not apply the action.");
    }
    exitSelect();
  };

  const deleteForever = async () => {
    if (selection.length === 0) return;
    if (
      !window.confirm(
        `Delete ${selection.length} message${selection.length === 1 ? "" : "s"} forever? This cannot be undone.`,
      )
    )
      return;
    try {
      await Promise.all(
        selection.map((id) => adminDeleteMail({ data: { password, id } })),
      );
      setMails((cur) => cur?.filter((x) => !selection.includes(x.id)) ?? null);
      setSelectedId((cur) => (cur && selection.includes(cur) ? null : cur));
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Could not delete the messages.");
    }
    exitSelect();
  };

  // Tap shines the row green for a split second, then opens it.
  const tapMail = (m: MailRow) => {
    if (flashId) return;
    setFlashId(m.id);
    window.setTimeout(() => {
      openMail(m);
      setFlashId(null);
    }, 220);
  };

  const openMail = (m: MailRow) => {
    if (m.status === "draft") {
      setCompose({
        open: true,
        to: m.to.join(", "),
        subject: m.subject,
        message: m.text,
        fromLocal: m.from?.split("@")[0] ?? "",
        target: "custom",
        draftId: m.id,
      });
      return;
    }
    setSelectedId(m.id);
    if (isMobile()) history.pushState({ sid: m.id }, "");
    if (!m.read) patch(m.id, { read: true });
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this message forever?")) return;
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
      if (compose.draftId) await adminDeleteMail({ data: { password, id: compose.draftId } });
      setNotice(`Sent to ${r.sent} recipient${r.sent === 1 ? "" : "s"}.`);
      setCompose(null);
      await load(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sending failed.");
    } finally {
      setSending(false);
    }
  };

  const keepDraft = async () => {
    if (!compose) return;
    try {
      await saveDraft({
        data: {
          password,
          to: compose.to,
          subject: compose.subject,
          message: compose.message,
          fromLocal: compose.fromLocal,
        },
      });
      setNotice("Draft saved.");
      setCompose(null);
      setView("drafts");
      await load(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the draft.");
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

  const q = query.trim().toLowerCase();
  const matches = (m: MailRow) =>
    !q ||
    [m.subject, m.to.join(" "), m.from ?? "", m.sender ?? "", m.text].some((s) =>
      s.toLowerCase().includes(q),
    );
  const counts = VIEWS.map((v) => ({
    ...v,
    count: mails.filter((m) => inView(m, v.id)).length,
  }));
  const visible = mails.filter((m) => inView(m, view) && matches(m));
  const selected = mails.find((m) => m.id === selectedId) ?? null;
  const selectedFolder = selected ? defaultFolder(selected) : null;

  const folderButtons = (onClose?: () => void) =>
    counts.map((f) => (
      <button
        key={f.id}
        type="button"
        onClick={() => {
          setView(f.id);
          setSelectedId(null);
          onClose?.();
        }}
        className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
          view === f.id
            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/40 ring-2 ring-primary/30"
            : "text-muted-foreground hover:bg-secondary/60"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <f.icon className="h-4 w-4" /> {f.label}
        </span>
        <span className="text-xs font-bold">{f.count}</span>
      </button>
    ));

  return (
    <div className="flex h-screen flex-col bg-background font-sans text-foreground">
      <header className="flex shrink-0 items-center gap-3 border-b border-white/50 bg-white/70 px-4 py-3 backdrop-blur-2xl">
        <button
          type="button"
          aria-label="Folders"
          onClick={() => setMenuOpen(true)}
          className="shrink-0 rounded-lg border border-border p-2 text-foreground sm:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="relative mx-auto w-full max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mail"
            className="w-full rounded-full border border-input bg-background py-2.5 pl-11 pr-4 text-sm outline-none focus:border-primary"
          />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-56 shrink-0 flex-col overflow-y-auto border-r border-white/50 bg-white/60 px-3 py-4 backdrop-blur-xl sm:flex">
          {folderButtons()}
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
          {visible.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">
              {q ? "No messages match your search." : "Nothing in this folder yet."}
            </p>
          )}
          {visible.map((m) => (
            <div
              key={m.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (Date.now() < suppressClick.current) return;
                if (selectMode) toggleSelect(m.id);
                else tapMail(m);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") tapMail(m);
              }}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => startPress(m.id, e.clientX, e.clientY)}
              onPointerUp={clearPress}
              onPointerLeave={clearPress}
              onPointerMove={(e) => {
                if (
                  Math.abs(e.clientX - pressStart.current.x) > 12 ||
                  Math.abs(e.clientY - pressStart.current.y) > 12
                ) {
                  clearPress();
                }
              }}
              className={`cursor-pointer touch-manipulation border-b border-border px-4 py-3 transition select-none hover:bg-secondary/50 ${
                selection.includes(m.id) || selectedId === m.id
                  ? "bg-secondary/70"
                  : "bg-card"
              } ${flashId === m.id ? "tap-flash" : ""}`}
            >
              <div className="flex items-center gap-2">
                {selectMode && (
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                      selection.includes(m.id)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border"
                    }`}
                  >
                    {selection.includes(m.id) && <Check className="h-3 w-3" />}
                  </span>
                )}
                <button
                  type="button"
                  aria-label={m.starred ? "Remove star" : "Star"}
                  onClick={(e) => {
                    e.stopPropagation();
                    patch(m.id, { starred: !m.starred });
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="shrink-0"
                >
                  <Star
                    className={`h-4 w-4 ${m.starred ? "fill-gold text-gold" : "text-muted-foreground/50"}`}
                  />
                </button>
                {m.status === "received" && !m.read && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />
                )}
                <span
                  className={`min-w-0 flex-1 truncate text-sm ${
                    m.read ? "text-foreground" : "font-bold text-foreground"
                  }`}
                >
                  {addressLine(m)}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(m.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <p className={`min-w-0 flex-1 truncate text-sm ${m.read ? "text-foreground" : "font-bold"}`}>
                  {m.subject}
                </p>
                {m.status === "draft" && (
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                    draft
                  </span>
                )}
                {m.labels.map((l) => {
                  const label = LABELS.find((x) => x.id === l);
                  return (
                    <span
                      key={l}
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${label?.cls ?? "bg-muted"}`}
                      title={l}
                    />
                  );
                })}
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{snippet(m)}</p>
            </div>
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
                  onClick={() => {
                    if (isMobile()) history.back();
                    else setSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary sm:hidden"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <h2 className="min-w-0 flex-1 truncate font-display text-lg font-bold">
                  {selected.subject}
                </h2>
                <button
                  type="button"
                  aria-label="Star"
                  onClick={() => patch(selected.id, { starred: !selected.starred })}
                >
                  <Star
                    className={`h-5 w-5 ${selected.starred ? "fill-gold text-gold" : "text-muted-foreground/60"}`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-5 py-2.5">
                {selected.status === "received" && selected.read && (
                  <button
                    type="button"
                    onClick={() => patch(selected.id, { read: false })}
                    className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:border-primary"
                  >
                    Mark unread
                  </button>
                )}
                {selectedFolder !== "archive" && (
                  <button
                    type="button"
                    onClick={() => patch(selected.id, { folder: "archive" })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:border-primary"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                )}
                {selectedFolder === "archive" && (
                  <button
                    type="button"
                    onClick={() =>
                      patch(selected.id, {
                        folder: selected.status === "received" ? "inbox" : "sent",
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:border-primary"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Unarchive
                  </button>
                )}
                {selectedFolder !== "bin" && (
                  <button
                    type="button"
                    onClick={() => patch(selected.id, { folder: "bin" })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Bin
                  </button>
                )}
                {selectedFolder === "bin" && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        patch(selected.id, {
                          folder: selected.status === "received" ? "inbox" : "sent",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:border-primary"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(selected.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold text-destructive hover:border-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete forever
                    </button>
                  </>
                )}
                <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
                {LABELS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-label={`Label ${l.id}`}
                    onClick={() => toggleLabel(selected, l.id)}
                    className={`h-4 w-4 rounded-full transition ${l.cls} ${
                      selected.labels.includes(l.id)
                        ? "ring-2 ring-foreground/60 ring-offset-1"
                        : "opacity-40 hover:opacity-80"
                    }`}
                  />
                ))}
                {selected.status === "received" && selected.from && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompose({
                        open: true,
                        to: selected.from ?? "",
                        subject: `Re: ${selected.subject}`,
                        message: "",
                        fromLocal: "",
                        target: "custom",
                      });
                      setSelectedId(null);
                    }}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-foreground hover:border-primary"
                  >
                    <Reply className="h-3.5 w-3.5" /> Reply
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <p className="break-words text-sm text-muted-foreground [overflow-wrap:anywhere]">
                  {addressLine(selected)} · {new Date(selected.createdAt).toLocaleString()} ·{" "}
                  <span className="font-semibold text-primary">{selected.status}</span>
                </p>
                {selected.html ? (
                  <div className="mt-5">
                    <div className="mb-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowHtml(true)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          showHtml
                            ? "border-primary bg-secondary text-primary"
                            : "border-border text-muted-foreground hover:border-primary"
                        }`}
                      >
                        Rendered
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowHtml(false)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          !showHtml
                            ? "border-primary bg-secondary text-primary"
                            : "border-border text-muted-foreground hover:border-primary"
                        }`}
                      >
                        Plain text
                      </button>
                    </div>
                    {showHtml ? (
                      <iframe
                        title={selected.subject}
                        sandbox="allow-popups allow-popups-to-escape-sandbox"
                        srcDoc={renderableHtml(selected.html)}
                        className="h-[70vh] w-full rounded-lg border border-border bg-white"
                      />
                    ) : (
                      <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]">
                        {selected.text}
                      </pre>
                    )}
                  </div>
                ) : (
                  <pre className="mt-5 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]">
                    {selected.text}
                  </pre>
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

      <div
        className={`fixed inset-0 z-40 sm:hidden ${menuOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-black/20 backdrop-blur-md transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute left-0 top-0 flex h-full w-64 flex-col overflow-y-auto rounded-r-[2rem] border-r border-white/60 bg-white/70 p-4 shadow-2xl backdrop-blur-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {folderButtons(() => setMenuOpen(false))}
        </div>
      </div>

      {selectMode && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-center gap-2 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-xl">
          <button
            type="button"
            aria-label="Done selecting"
            onClick={exitSelect}
            className="rounded-full border border-border p-2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
            {selection.length} selected
          </span>
          {view !== "bin" && (
            <button
              type="button"
              onClick={() => void applyBulk(() => ({ read: true }))}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-primary/50 px-3 py-2 text-xs font-semibold text-primary hover:bg-secondary"
            >
              <Check className="h-3.5 w-3.5" /> Read
            </button>
          )}
          {view === "archive" ? (
            <button
              type="button"
              onClick={() =>
                void applyBulk((m) => ({
                  folder: m.status === "received" ? "inbox" : "sent",
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-primary/50 px-3 py-2 text-xs font-semibold text-primary hover:bg-secondary"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Unarchive
            </button>
          ) : view === "bin" ? null : (
            <button
              type="button"
              onClick={() => void applyBulk(() => ({ folder: "archive" }))}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-border px-3 py-2 text-xs font-semibold text-foreground hover:border-primary"
            >
              <Archive className="h-3.5 w-3.5" /> Archive
            </button>
          )}
          {view === "bin" ? (
            <>
              <button
                type="button"
                onClick={() =>
                  void applyBulk((m) => ({
                    folder: m.status === "received" ? "inbox" : "sent",
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-primary/50 px-3 py-2 text-xs font-semibold text-primary hover:bg-secondary"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restore
              </button>
              <button
                type="button"
                onClick={() => void deleteForever()}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-destructive/60 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete forever
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void applyBulk(() => ({ folder: "bin" }))}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-destructive/60 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" /> Bin
            </button>
          )}
        </div>
      )}

      {!compose &&
        !selectMode &&
        mounted &&
        createPortal(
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
            style={{ position: "fixed", right: "1.25rem", bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
            className="z-50 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-xl shadow-primary/30 transition hover:bg-primary-deep"
          >
            <PenSquare className="h-4 w-4" /> Compose
          </button>,
          document.body,
        )}

      {compose && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-card p-6 shadow-2xl ring-1 ring-border">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {compose.draftId ? "Edit draft" : "Compose"}
              </h2>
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
                All subscribers{subscriberCount !== null ? ` (${subscriberCount})` : ""}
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

            <div className="mt-5 flex flex-wrap gap-3">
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
                onClick={() => void keepDraft()}
                className="rounded-full border-2 border-primary/50 px-6 py-3 font-semibold text-primary transition hover:border-primary hover:bg-secondary"
              >
                Save draft
              </button>
              <button
                type="button"
                onClick={() => setCompose(null)}
                className="rounded-full border-2 border-destructive/60 px-6 py-3 font-semibold text-destructive transition hover:border-destructive hover:bg-destructive/10"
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