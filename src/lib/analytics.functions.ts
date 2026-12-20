import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { timingSafeEqual } from "node:crypto";
import { visits } from "@/server/visits.server";

function checkAdmin(password: string) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected || expected.length < 8)
    throw new Error("ADMIN_PASSWORD is not set (min 8 characters).");
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("Wrong password.");
}

export const adminGetSiteStats = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string() }))
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const col = await visits();
    const [viewsRow] = await col.aggregate<{ n: number }>([{ $count: "n" }]).toArray();
    const visitorHashes = await col.distinct("ipHash");
    const countryRows = await col
      .aggregate<{ _id: string; n: number }>([
        { $group: { _id: "$country", n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 10 },
      ])
      .toArray();
    const pageRows = await col
      .aggregate<{ _id: string; n: number }>([
        { $group: { _id: "$path", n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 8 },
      ])
      .toArray();
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const dayRows = await col
      .aggregate<{ _id: string; n: number }>([
        { $match: { ts: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$ts" } }, n: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ])
      .toArray();
    return {
      views: viewsRow?.n ?? 0,
      visitors: visitorHashes.length,
      countries: countryRows.map((r) => ({ country: r._id, count: r.n })),
      topPages: pageRows.map((r) => ({ path: r._id, count: r.n })),
      daily: dayRows.map((r) => ({ day: r._id, count: r.n })),
    };
  });