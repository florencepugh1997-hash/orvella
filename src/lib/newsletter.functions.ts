import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { newsletterSubscribers } from "@/server/db.server";

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string().trim().email().max(200) }))
  .handler(async ({ data }) => {
    const col = await newsletterSubscribers();
    const email = data.email.toLowerCase();
    await col.updateOne(
      { email },
      { $setOnInsert: { email, createdAt: new Date() } },
      { upsert: true },
    );
    return { ok: true };
  });