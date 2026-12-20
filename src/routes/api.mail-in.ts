import { createFileRoute } from "@tanstack/react-router";
import { mailMessages, type MailMessage } from "@/server/db.server";

// Catch-all mail receiver: Cloudflare Email Worker posts every incoming
// message here and it lands in the mailbox Inbox.
export const Route = createFileRoute("/api/mail-in")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["MAIL_IN_SECRET"];
        if (!secret) return new Response("Mail inbox is not configured", { status: 503 });
        if (request.headers.get("x-mail-secret") !== secret)
          return new Response("Unauthorized", { status: 401 });

        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return new Response("Bad json", { status: 400 });
        }
        const { from, to, subject, text, html } = body;
        if (typeof to !== "string" || !to.includes("@"))
          return new Response("Bad payload", { status: 400 });

        const col = await mailMessages();
        const doc: Omit<MailMessage, "_id"> = {
          to: [to],
          from: typeof from === "string" ? from : undefined,
          subject: typeof subject === "string" ? subject.slice(0, 200) : "(no subject)",
          text: typeof text === "string" ? text.slice(0, 20000) : "",
          html: typeof html === "string" && html ? html.slice(0, 200000) : undefined,
          status: "received",
          createdAt: new Date(),
        };
        await col.insertOne(doc as MailMessage);
        return new Response("ok", { status: 200 });
      },
    },
  },
});