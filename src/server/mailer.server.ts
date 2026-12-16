import { mailMessages, type MailMessage } from "@/server/db.server";

export type MailInput = { to: string[]; subject: string; text: string };

// Sends through Resend when RESEND_API_KEY is set. Without a key the message is
// stored in the outbox collection instead, so nothing is silently lost.
export async function sendMail({ to, subject, text }: MailInput) {
  const key = process.env["RESEND_API_KEY"];
  let status: "sent" | "logged" = "logged";
  if (key) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env["MAIL_FROM"] ?? "Orvella Cares <onboarding@resend.dev>",
        to,
        subject,
        text,
      }),
    });
    if (!res.ok) throw new Error(`Email provider responded ${res.status}`);
    status = "sent";
  } else {
    console.info(
      `[mail] RESEND_API_KEY not set, storing in outbox: "${subject}" to ${to.join(", ")}`,
    );
  }
  const col = await mailMessages();
  const doc: Omit<MailMessage, "_id"> = { to, subject, text, status, createdAt: new Date() };
  await col.insertOne(doc as MailMessage);
}