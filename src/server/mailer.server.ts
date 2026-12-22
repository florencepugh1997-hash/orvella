import { mailMessages, type MailMessage } from "@/server/db.server";

export type MailInput = {
  to: string[];
  subject: string;
  text: string;
  html?: string | undefined;
  from?: string | undefined;
};

export function siteUrl() {
  return process.env["SITE_URL"] ?? "https://orvellacares.org";
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function brandedEmail(innerHtml: string) {
  const url = siteUrl();
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#eaf4ee;font-family:Georgia,'Times New Roman',serif;color:#123f2e;">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dfe9e2;">
  <div style="background:#eaf4ee;padding:24px 24px 18px;text-align:center;">
    <img src="${url}/orvellalogo.png" alt="Orvella Cares" height="64" style="height:64px;width:auto;" />
    <div style="margin-top:10px;font-size:14px;letter-spacing:3px;font-weight:bold;color:#123f2e;">ORVELLA CARES</div>
  </div>
  <div style="padding:28px 28px 8px;font-size:16px;line-height:1.6;">
${innerHtml}
  </div>
  <div style="padding:16px 28px 24px;border-top:1px solid #eaf4ee;margin-top:20px;">
    <p style="margin:0;font-size:12px;color:#5b6b60;">Orvella Cares · Together we lift each other up</p>
    <p style="margin:6px 0 0;font-size:12px;color:#5b6b60;">Reply any time: hello@orvellacares.org</p>
  </div>
</div>
</body>
</html>`;
}

// Sends through Resend when RESEND_API_KEY is set. Without a key the message is
// stored in the outbox collection instead, so nothing is silently lost.
// Resend rate-limits on the free plan (2 requests/second, 100 emails/day), so
// a 429 is retried a few times with backoff, and the provider's own message is
// surfaced instead of a bare status code.
export async function sendMail({ to, subject, text, html, from }: MailInput) {
  const key = process.env["RESEND_API_KEY"];
  let status: "sent" | "logged" = "logged";
  if (key) {
    const payload = JSON.stringify({
      from: from
        ? `Orvella Cares <${from}>`
        : (process.env["MAIL_FROM"] ?? "Orvella Cares <onboarding@resend.dev>"),
      to,
      subject,
      text,
      html,
    });
    let errorStatus = 0;
    let errorBody = "";
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: payload,
      });
      if (res.ok) {
        status = "sent";
        errorStatus = 0;
        break;
      }
      errorStatus = res.status;
      errorBody = await res.text().catch(() => "");
      if (
        res.status === 429 &&
        attempt < 3 &&
        !errorBody.includes("daily_quota_exceeded")
      ) {
        const retryAfter = Number(res.headers.get("retry-after"));
        const waitMs =
          Number.isFinite(retryAfter) && retryAfter > 0
            ? retryAfter * 1000
            : 1200 * 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        continue;
      }
      break;
    }
    if (errorStatus !== 0) {
      const detail = errorBody ? `: ${errorBody.slice(0, 300)}` : "";
      throw new Error(`Email provider responded ${errorStatus}${detail}`);
    }
  } else {
    console.info(
      `[mail] RESEND_API_KEY not set, storing in outbox: "${subject}" to ${to.join(", ")}`,
    );
  }
  const col = await mailMessages();
  const doc: Omit<MailMessage, "_id"> = {
    to,
    subject,
    text,
    html,
    sender: from,
    status,
    createdAt: new Date(),
  };
  await col.insertOne(doc as MailMessage);
}