// Cloudflare Email Worker for Orvella Cares.
//
// What it does: every email that arrives for orvellacares.org (catch-all) is
// parsed here and posted into the Orvella mailbox at /api/mail-in, so it shows
// up on the mailbox page instead of living in some other provider's inbox.
//
// How to deploy:
// 1. Cloudflare dashboard -> Workers & Pages -> Create -> Worker -> paste this file.
// 2. In the Worker settings add two environment variables:
//      APP_URL         = https://orvellacares.org   (your live site URL)
//      MAIL_IN_SECRET  = the same value as MAIL_IN_SECRET in your .env / Vercel env
// 3. Cloudflare -> Email -> Email Routing -> Rules -> Catch-all ->
//      action: Send to Worker -> pick this Worker.
// 4. Test by sending any email to anything@orvellacares.org.

export default {
  async email(message, env, ctx) {
    const raw = await new Response(message.raw).text();
    const { headers, body } = splitRaw(raw);
    const pick = (name) => headers[name] ?? "";

    let text = "";
    const type = pick("content-type");
    if (/multipart/i.test(type)) {
      const m = type.match(/boundary="([^"]+)"|boundary=([^;\s]+)/);
      text = plainPart(body, m ? m[1] ?? m[2] : "");
    }
    if (!text) text = /html/i.test(type) ? stripTags(body) : decodeQP(body);

    const res = await fetch(`${env.APP_URL}/api/mail-in`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-mail-secret": env.MAIL_IN_SECRET,
      },
      body: JSON.stringify({
        from: addressOf(pick("from")),
        to: addressOf(pick("to")) || message.to,
        subject: decodeWords(pick("subject")) || "(no subject)",
        text: text.slice(0, 20000),
      }),
    });
    if (!res.ok) console.error("mail-in post failed:", res.status);
  },
};

function splitRaw(raw) {
  const idx = raw.search(/\r?\n\r?\n/);
  if (idx === -1) return { headers: {}, body: "" };
  const head = raw.slice(0, idx);
  const body = raw.slice(idx).replace(/^\r?\n\r?\n/, "");
  const headers = {};
  for (const line of head.split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return { headers, body };
}

function plainPart(body, boundary) {
  if (!boundary) return "";
  for (const part of body.split(`--${boundary}`)) {
    if (!part || part.trim() === "--") continue;
    const hIdx = part.search(/\r?\n\r?\n/);
    if (hIdx === -1) continue;
    const head = part.slice(0, hIdx);
    const content = part.slice(hIdx).replace(/^\r?\n\r?\n/, "");
    if (/content-type:\s*text\/plain/i.test(head)) return decodeQP(content);
  }
  return "";
}

function decodeQP(s) {
  return s
    .replace(/=\r?\n/g, "")
    .replace(/=([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function stripTags(s) {
  return decodeQP(
    s.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function addressOf(s) {
  const m = s.match(/<([^>]+)>/);
  return (m ? m[1] : s).trim();
}

function decodeWords(s) {
  return s.replace(/=\?([^?]*)\?([QB])\?([^?]*)\?=/gi, (_, _charset, enc, word) => {
    if (enc.toUpperCase() === "B") {
      try {
        const bytes = Uint8Array.from(atob(word), (c) => c.charCodeAt(0));
        return new TextDecoder().decode(bytes);
      } catch {
        return word;
      }
    }
    return word.replace(/=_/g, "=").replace(/=([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  });
}