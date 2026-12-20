import { createHash } from "node:crypto";
import { type Collection, type ObjectId } from "mongodb";
import { getClient } from "./db.server";

export type Visit = {
  _id: ObjectId;
  ts: Date;
  country: string;
  path: string;
  ipHash: string;
};

let visitsIndexes: Promise<unknown> | undefined;

export async function visits(): Promise<Collection<Visit>> {
  const client = await getClient();
  const col = client.db(process.env["MONGODB_DB"] || "orvella").collection<Visit>("visits");
  visitsIndexes ??= col.createIndex({ ts: -1 }).catch((e) => {
    visitsIndexes = undefined;
    throw e;
  });
  await visitsIndexes;
  return col;
}

// Fire-and-forget page view record. Country comes from the hosting edge
// (Vercel or Cloudflare headers); IPs are stored as hashes, never raw.
export async function recordVisit(request: Request): Promise<void> {
  const url = new URL(request.url);
  const rawCountry =
    request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry") ?? "";
  const country = /^[a-z]{2}$/i.test(rawCountry) ? rawCountry.toUpperCase() : rawCountry || "Unknown";
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() ?? "";
  const col = await visits();
  const doc: Omit<Visit, "_id"> = {
    ts: new Date(),
    country,
    path: url.pathname,
    ipHash: createHash("sha256").update(ip).digest("hex").slice(0, 32),
  };
  await col.insertOne(doc as Visit);
}