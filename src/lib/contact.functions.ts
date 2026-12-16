import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { mailMessages, type MailMessage } from "@/server/db.server";

export const CONTACT_INBOX = "hello@orvellacares.org";

export const submitContact = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(200),
      message: z.string().trim().min(1).max(2000),
    }),
  )
  .handler(async ({ data }) => {
    const col = await mailMessages();
    const doc: Omit<MailMessage, "_id"> = {
      to: [CONTACT_INBOX],
      from: data.email,
      subject: `Contact form: ${data.name}`,
      text: data.message,
      status: "received",
      createdAt: new Date(),
    };
    await col.insertOne(doc as MailMessage);
    return { ok: true };
  });