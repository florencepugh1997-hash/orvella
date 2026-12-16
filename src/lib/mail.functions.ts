import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { timingSafeEqual } from "node:crypto";
import { mailMessages, newsletterSubscribers } from "@/server/db.server";
import { brandedEmail, escapeHtml, sendMail } from "@/server/mailer.server";

function checkAdmin(password: string) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected || expected.length < 8)
    throw new Error("ADMIN_PASSWORD is not set (min 8 characters).");
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("Wrong password.");
}

export const adminListMails = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string() }))
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const col = await mailMessages();
    const rows = await col.find().sort({ createdAt: -1 }).limit(100).toArray();
    return rows.map((m) => ({
      id: m._id.toHexString(),
      to: m.to,
      from: m.from,
      subject: m.subject,
      text: m.text,
      status: m.status,
      createdAt: m.createdAt.toISOString(),
    }));
  });

export const sendNewsletterEmail = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string(),
      subject: z.string().trim().min(1).max(200),
      message: z.string().trim().min(1).max(5000),
      target: z.enum(["subscribers", "custom"]),
      emails: z.array(z.string().trim().email().max(200)).max(50).optional(),
    }),
  )
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    let recipients: string[];
    if (data.target === "subscribers") {
      const col = await newsletterSubscribers();
      recipients = (await col.find().toArray()).map((s) => s.email);
    } else {
      recipients = data.emails ?? [];
      if (recipients.length === 0) throw new Error("Add at least one email address.");
    }
    const html = brandedEmail(
      data.message
        .split(/\n{2,}|\n/)
        .map((p) => `<p style="margin:0 0 16px;">${escapeHtml(p)}</p>`)
        .join(""),
    );
    for (const email of recipients) {
      await sendMail({ to: [email], subject: data.subject, text: data.message, html });
    }
    return { sent: recipients.length };
  });