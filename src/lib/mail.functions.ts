import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { timingSafeEqual } from "node:crypto";
import { ObjectId } from "mongodb";
import { mailMessages, newsletterSubscribers, type MailMessage } from "@/server/db.server";
import { brandedEmail, escapeHtml, sendMail } from "@/server/mailer.server";

const mailId = z.string().regex(/^[0-9a-f]{24}$/i, "Invalid mail id");
const fromLocal = z
  .string()
  .trim()
  .regex(/^[a-z0-9._-]{1,60}$/i, "Use letters, numbers, dots, dashes or underscores only");

function senderAddress(local?: string) {
  if (!local) return undefined;
  const domain = process.env["MAIL_DOMAIN"] ?? "orvellacares.org";
  return `${local}@${domain}`;
}

function checkAdmin(password: string) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected || expected.length < 8)
    throw new Error("ADMIN_PASSWORD is not set (min 8 characters).");
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("Wrong password.");
}

export const adminCountSubscribers = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string() }))
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const col = await newsletterSubscribers();
    return { count: await col.countDocuments() };
  });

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
      html: m.html,
      status: m.status,
      sender: m.sender,
      read: Boolean(m.read),
      starred: Boolean(m.starred),
      folder: m.folder,
      labels: m.labels ?? [],
      createdAt: m.createdAt.toISOString(),
    }));
  });

export const adminUpdateMail = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string(),
      id: mailId,
      patch: z.object({
        read: z.boolean().optional(),
        starred: z.boolean().optional(),
        folder: z.enum(["inbox", "sent", "drafts", "archive", "bin"]).optional(),
        labels: z.array(z.string()).max(6).optional(),
      }),
    }),
  )
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const col = await mailMessages();
    await col.updateOne({ _id: new ObjectId(data.id) }, { $set: data.patch });
    return { ok: true };
  });

export const saveDraft = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string(),
      to: z.string().trim().max(500),
      subject: z.string().trim().max(200),
      message: z.string().trim().max(5000),
      fromLocal: z.string().trim().max(60),
    }),
  )
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const col = await mailMessages();
    const to = data.to
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const doc: Omit<MailMessage, "_id"> = {
      to,
      from: senderAddress(data.fromLocal || undefined),
      subject: data.subject || "(no subject)",
      text: data.message,
      read: true,
      folder: "drafts",
      status: "draft",
      createdAt: new Date(),
    };
    await col.insertOne(doc as MailMessage);
    return { ok: true };
  });

export const sendReply = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string(),
      to: z.string().trim().email().max(200),
      subject: z.string().trim().min(1).max(200),
      message: z.string().trim().min(1).max(5000),
      fromLocal: fromLocal.optional(),
    }),
  )
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    await sendMail({
      to: [data.to],
      subject: data.subject,
      text: data.message,
      from: senderAddress(data.fromLocal),
      html: brandedEmail(
        data.message
          .split(/\n{2,}|\n/)
          .map((p) => `<p style="margin:0 0 16px;">${escapeHtml(p)}</p>`)
          .join(""),
      ),
    });
    return { ok: true };
  });

export const adminDeleteMail = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string(), id: mailId }))
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const col = await mailMessages();
    await col.deleteOne({ _id: new ObjectId(data.id) });
    return { ok: true };
  });

export const sendNewsletterEmail = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string(),
      subject: z.string().trim().min(1).max(200),
      message: z.string().trim().min(1).max(5000),
      target: z.enum(["subscribers", "custom"]),
      emails: z.array(z.string().trim().email().max(200)).max(50).optional(),
      fromLocal: fromLocal.optional(),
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
    const from = senderAddress(data.fromLocal);
    for (let i = 0; i < recipients.length; i++) {
      await sendMail({ to: [recipients[i]!], subject: data.subject, text: data.message, html, from });
      // Space out sends to stay under Resend's 2 requests/second limit.
      if (i < recipients.length - 1) await new Promise((r) => setTimeout(r, 650));
    }
    return { sent: recipients.length };
  });