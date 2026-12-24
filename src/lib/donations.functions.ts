// Server functions for donations. Code inside each .handler() runs only on the server;
// the browser just calls them over HTTP, so secrets and the database never reach it.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ObjectId, MongoServerError } from "mongodb";
import { timingSafeEqual } from "node:crypto";
import { causes } from "@/lib/causes";
import { findCoin, type CoinId, type NetworkId } from "@/lib/payment-config";
import { donations, type Donation, type DonationStatus } from "@/server/db.server";
import { brandedEmail, escapeHtml, sendMail } from "@/server/mailer.server";
import { usdPrices, verifyCryptoTx } from "@/server/verify-crypto.server";

// ── shared helpers ────────────────────────────────────────────────────
const idSchema = z.string().regex(/^[0-9a-f]{24}$/i, "Invalid donation id");

export type PublicDonation = {
  id: string;
  status: DonationStatus;
  method: Donation["method"];
  pledgedUsd: number;
  receivedUsd?: number | undefined;
  coin?: CoinId | undefined;
  network?: NetworkId | undefined;
  cryptoAmount?: number | undefined;
  giftCardProvider?: string | undefined;
  message?: string | undefined;
};

function toPublic(d: Donation): PublicDonation {
  return {
    id: d._id.toHexString(),
    status: d.status,
    method: d.method,
    pledgedUsd: d.pledgedUsd,
    receivedUsd: d.receivedUsd,
    coin: d.coin,
    network: d.network,
    cryptoAmount: d.cryptoAmount,
    giftCardProvider: d.giftCardProvider,
    message: d.statusMessage,
  };
}

async function load(id: string) {
  const col = await donations();
  const d = await col.findOne({ _id: new ObjectId(id) });
  if (!d) throw new Error("Donation not found");
  return { col, d };
}

async function update(id: ObjectId, set: Partial<Donation>) {
  const col = await donations();
  const d = await col.findOneAndUpdate(
    { _id: id },
    { $set: { ...set, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  return toPublic(d!);
}

/** Accepts a raw hash or a pasted explorer link, and normalises case where the chain allows it. */
function cleanTxHash(input: string, network: NetworkId) {
  const raw = input.trim().split(/[/?#]/).filter(Boolean).at(-1) ?? "";
  return network === "solana" ? raw : raw.toLowerCase();
}

function causeTitle(id: string) {
  return causes.find((c) => c.id === id)?.title ?? id;
}

async function sendThankYou(d: Donation, usd: number) {
  const title = causeTitle(d.causeId);
  const first = d.donorName.split(" ")[0] ?? d.donorName;
  const text = [
    `Hi ${first},`,
    "",
    `Thank you for your donation to Orvella Cares. We received $${usd.toLocaleString(undefined, { maximumFractionDigits: 2 })} for ${title}.`,
    "",
    "That money goes straight to the cause you picked, and we will share how it was used in the next update.",
    "Your gift means the world.",
    "",
    "With gratitude,",
    "The Orvella Cares team",
  ].join("\n");
  const amount = `$${usd.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  const html = brandedEmail(`
    <p style="margin:0 0 16px;font-size:20px;font-weight:bold;">Thank you, ${escapeHtml(first)}.</p>
    <p style="margin:0 0 16px;">We received <strong>${escapeHtml(amount)}</strong> for ${escapeHtml(title)}.</p>
    <p style="margin:0 0 16px;">That money goes straight to the cause you picked, and we will share how it was used in the next update.</p>
    <p style="margin:0 0 16px;">Your gift means the world.</p>
    <p style="margin:0;">With gratitude,<br />The Orvella Cares team</p>
  `);
  try {
    await sendMail({
      to: [d.email],
      subject: `Thank you, ${first}: your gift to ${title}`,
      text,
      html,
    });
  } catch (e) {
    console.error("thank-you email failed", e);
  }
}

// ── public config ─────────────────────────────────────────────────────
export const getCryptoPrices = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await usdPrices();
  } catch (e) {
    console.error("price lookup failed", e);
    return null;
  }
});

// ── create a pending donation (crypto or gift card) ───────────────────
export const createDonation = createServerFn({ method: "POST" })
  .validator(
    z.object({
      donorName: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(200),
      causeId: z.string().refine((id) => causes.some((c) => c.id === id), "Unknown cause"),
      amount: z.number().min(1).max(1_000_000),
      method: z.enum(["crypto", "giftcard"]).optional(),
      coin: z.string().optional(),
      network: z.string().optional(),
      giftCardProvider: z.string().trim().min(1).max(80).optional(),
      giftCardCode: z.string().trim().max(200).optional(),
      giftCardImage: z.string().max(3_000_000).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const col = await donations();
    const now = new Date();

    if (data.method === "giftcard") {
      const provider = data.giftCardProvider?.trim();
      const code = data.giftCardCode?.trim() || undefined;
      const image = data.giftCardImage || undefined;
      if (!provider) throw new Error("Pick the gift card provider.");
      if (!code && !image)
        throw new Error("Enter the gift card code or upload a photo of the card.");

      const doc: Omit<Donation, "_id"> = {
        donorName: data.donorName,
        email: data.email.toLowerCase(),
        causeId: data.causeId,
        pledgedUsd: data.amount,
        method: "giftcard",
        status: "awaiting_review",
        giftCardProvider: provider,
        giftCardCode: code,
        giftCardImage: image,
        statusMessage:
          "Thank you! We received your gift card details. Our team will verify the card and confirm your donation shortly.",
        createdAt: now,
        updatedAt: now,
      };
      const { insertedId } = await col.insertOne(doc as Donation);
      return toPublic({ ...doc, _id: insertedId } as Donation);
    }

    const c = findCoin(data.coin ?? "");
    const n = c?.networks.find((x) => x.id === data.network);
    if (!c || !n) throw new Error("Pick a coin and network.");

    const doc: Omit<Donation, "_id"> = {
      donorName: data.donorName,
      email: data.email.toLowerCase(),
      causeId: data.causeId,
      pledgedUsd: data.amount,
      method: "crypto",
      status: "pending",
      coin: c.id,
      network: n.id,
      createdAt: now,
      updatedAt: now,
    };
    const { insertedId } = await col.insertOne(doc as Donation);
    return toPublic({ ...doc, _id: insertedId } as Donation);
  });

// ── "I've paid" for direct crypto: verify on the blockchain ───────────
async function verifyAndSave(d: Donation, txHash: string): Promise<PublicDonation> {
  let result;
  try {
    result = await verifyCryptoTx(d.coin!, d.network!, txHash);
  } catch (e) {
    console.error("crypto verification error", e);
    return update(d._id, {
      status: "awaiting_confirmation",
      statusMessage:
        "We couldn't reach the blockchain just now. We'll keep checking. You can also try again in a minute.",
    });
  }
  if (result.state === "invalid") {
    return update(d._id, { status: "pending", txHash: undefined, statusMessage: result.message });
  }
  if (result.state === "unconfirmed") {
    return update(d._id, { status: "awaiting_confirmation", statusMessage: result.message });
  }
  // Refuse transactions sent well before this donation was started (stops people claiming old transfers).
  if (result.time.getTime() < d.createdAt.getTime() - 6 * 60 * 60 * 1000) {
    return update(d._id, {
      status: "pending",
      txHash: undefined,
      statusMessage:
        "That transaction was sent before this donation was started. Please use the transaction from your new payment.",
    });
  }
  let usd: number | undefined;
  try {
    usd = Math.round(result.amount * (await usdPrices())[d.coin!] * 100) / 100;
  } catch (e) {
    console.error("price lookup failed", e);
  }
  if (!usd || !Number.isFinite(usd)) {
    return update(d._id, {
      status: "awaiting_review",
      cryptoAmount: result.amount,
      statusMessage:
        "We received your payment! We're confirming its dollar value and will add it shortly.",
    });
  }
  const confirmed = await update(d._id, {
    status: "confirmed",
    cryptoAmount: result.amount,
    receivedUsd: usd,
    confirmedAt: new Date(),
    statusMessage: undefined,
  });
  void sendThankYou({ ...d, receivedUsd: usd }, usd);
  return confirmed;
}

export const submitCryptoTx = createServerFn({ method: "POST" })
  .validator(z.object({ id: idSchema, txHash: z.string().min(10).max(300) }))
  .handler(async ({ data }) => {
    const { col, d } = await load(data.id);
    if (d.method !== "crypto") throw new Error("This donation isn't a crypto donation.");
    if (d.status === "confirmed") return toPublic(d);
    const txHash = cleanTxHash(data.txHash, d.network!);
    try {
      await col.updateOne({ _id: d._id }, { $set: { txHash, updatedAt: new Date() } });
    } catch (e) {
      if (e instanceof MongoServerError && e.code === 11000) {
        return update(d._id, {
          statusMessage: "This transaction has already been used for another donation.",
        });
      }
      throw e;
    }
    return verifyAndSave({ ...d, txHash }, txHash);
  });

// ── re-check a donation (polling or retry) ────────────────────────────
export const checkDonation = createServerFn({ method: "POST" })
  .validator(z.object({ id: idSchema }))
  .handler(async ({ data }) => {
    const { d } = await load(data.id);
    if (d.status === "confirmed" || d.status === "failed") return toPublic(d);
    if (d.method === "crypto" && d.txHash && d.status === "awaiting_confirmation")
      return verifyAndSave(d, d.txHash);
    return toPublic(d);
  });

// ── leaderboard & stats (confirmed donations only; emails never leave the server) ──
export const getTopDonors = createServerFn({ method: "GET" }).handler(async () => {
  const col = await donations();
  const rows = await col
    .aggregate<{ donor_name: string; total: number; donations: number }>([
      { $match: { status: "confirmed" } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$email",
          donor_name: { $first: "$donorName" },
          total: { $sum: "$receivedUsd" },
          donations: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 10 },
      { $project: { _id: 0, donor_name: 1, total: 1, donations: 1 } },
    ])
    .toArray();
  return rows;
});

export const getDonationStats = createServerFn({ method: "GET" }).handler(async () => {
  const col = await donations();
  const [row] = await col
    .aggregate<{ total: number; donors: number }>([
      { $match: { status: "confirmed" } },
      { $group: { _id: null, total: { $sum: "$receivedUsd" }, emails: { $addToSet: "$email" } } },
      { $project: { _id: 0, total: 1, donors: { $size: "$emails" } } },
    ])
    .toArray();
  return row ?? { total: 0, donors: 0 };
});

// ── admin (password in ADMIN_PASSWORD) ────────────────────────────────
function checkAdmin(password: string) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected || expected.length < 8)
    throw new Error("ADMIN_PASSWORD is not set (min 8 characters).");
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("Wrong password.");
}

export const adminListDonations = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string(), filter: z.enum(["review", "all"]) }))
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const col = await donations();
    const query =
      data.filter === "review"
        ? { status: { $in: ["awaiting_review", "awaiting_confirmation"] as DonationStatus[] } }
        : {};
    const rows = await col.find(query).sort({ createdAt: -1 }).limit(200).toArray();
    return rows.map((d) => ({
      ...toPublic(d),
      donorName: d.donorName,
      email: d.email,
      causeId: d.causeId,
      txHash: d.txHash,
      providerRef: d.providerRef,
      giftCardProvider: d.giftCardProvider,
      giftCardCode: d.giftCardCode,
      giftCardImage: d.giftCardImage,
      createdAt: d.createdAt.toISOString(),
    }));
  });

export const adminSetStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string(),
      id: idSchema,
      status: z.enum(["confirmed", "failed"]),
      receivedUsd: z.number().min(0).max(1_000_000).optional(),
    }),
  )
  .handler(async ({ data }) => {
    checkAdmin(data.password);
    const { d } = await load(data.id);
    if (data.status === "confirmed") {
      const usd = data.receivedUsd ?? d.receivedUsd ?? d.pledgedUsd;
      const updated = await update(d._id, {
        status: "confirmed",
        receivedUsd: usd,
        confirmedAt: new Date(),
        statusMessage: undefined,
      });
      void sendThankYou({ ...d, receivedUsd: usd }, usd);
      return updated;
    }
    return update(d._id, {
      status: "failed",
      statusMessage:
        "We couldn't find this payment. Please contact us if you believe this is a mistake.",
    });
  });
