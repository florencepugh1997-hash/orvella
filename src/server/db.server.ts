import { MongoClient, type Collection, type ObjectId } from "mongodb";
import type { CoinId, NetworkId, PaymentMethod } from "@/lib/payment-config";

export type DonationStatus =
  | "pending" // created, donor hasn't paid yet
  | "awaiting_confirmation" // crypto tx seen but not yet confirmed on-chain
  | "awaiting_review" // Zelle or a crypto payment that needs a human to check
  | "confirmed"
  | "failed";

export type Donation = {
  _id: ObjectId;
  donorName: string;
  email: string;
  causeId: string;
  /** Amount the donor said they would give, in USD. */
  pledgedUsd: number;
  /** Amount actually received, in USD. Only this counts on the leaderboard. */
  receivedUsd?: number | undefined;
  method: PaymentMethod;
  status: DonationStatus;
  coin?: CoinId | undefined;
  network?: NetworkId | undefined;
  txHash?: string | undefined;
  cryptoAmount?: number | undefined;
  /** PayPal order id, Coinbase charge id, or the donor's Zelle note. */
  providerRef?: string | undefined;
  giftCardProvider?: string | undefined;
  giftCardCode?: string | undefined;
  giftCardImage?: string | undefined;
  paymentUrl?: string | undefined;
  statusMessage?: string | undefined;
  createdAt: Date;
  updatedAt: Date;
  confirmedAt?: Date | undefined;
};

let clientPromise: Promise<MongoClient> | undefined;

export async function getClient() {
  if (!clientPromise) {
    const uri = process.env["MONGODB_URI"];
    if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env (see README).");
    clientPromise = new MongoClient(uri).connect().catch((e) => {
      clientPromise = undefined;
      throw e;
    });
  }
  return clientPromise;
}

let indexesReady: Promise<unknown> | undefined;

export type NewsletterSubscriber = {
  _id: ObjectId;
  email: string;
  createdAt: Date;
};

let newsletterIndexesReady: Promise<unknown> | undefined;

export async function newsletterSubscribers(): Promise<Collection<NewsletterSubscriber>> {
  const client = await getClient();
  const col = client
    .db(process.env["MONGODB_DB"] || "orvella")
    .collection<NewsletterSubscriber>("newsletter_subscribers");
  newsletterIndexesReady ??= col
    .createIndex({ email: 1 }, { unique: true })
    .catch((e) => {
      newsletterIndexesReady = undefined;
      throw e;
    });
  await newsletterIndexesReady;
  return col;
}

export type MailMessage = {
  _id: ObjectId;
  to: string[];
  from?: string | undefined;
  subject: string;
  text: string;
  html?: string | undefined;
  sender?: string | undefined;
  status: "sent" | "logged" | "received" | "draft";
  read?: boolean | undefined;
  starred?: boolean | undefined;
  folder?: "inbox" | "sent" | "drafts" | "archive" | "bin" | undefined;
  labels?: string[] | undefined;
  createdAt: Date;
};

let mailIndexesReady: Promise<unknown> | undefined;

export async function mailMessages(): Promise<Collection<MailMessage>> {
  const client = await getClient();
  const col = client.db(process.env["MONGODB_DB"] || "orvella").collection<MailMessage>("emails");
  mailIndexesReady ??= col.createIndex({ createdAt: -1 }).catch((e) => {
    mailIndexesReady = undefined;
    throw e;
  });
  await mailIndexesReady;
  return col;
}

export async function donations(): Promise<Collection<Donation>> {
  const client = await getClient();
  const col = client.db(process.env["MONGODB_DB"] || "orvella").collection<Donation>("donations");
  indexesReady ??= Promise.all([
    // One blockchain transaction can only ever be credited once.
    col.createIndex(
      { network: 1, txHash: 1 },
      { unique: true, partialFilterExpression: { txHash: { $type: "string" } } },
    ),
    col.createIndex({ status: 1, createdAt: -1 }),
  ]).catch((e) => {
    indexesReady = undefined;
    throw e;
  });
  await indexesReady;
  return col;
}
