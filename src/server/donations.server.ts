import type { ObjectId } from "mongodb";
import { causes } from "@/lib/causes";
import { donations, type Donation, type DonationStatus } from "@/server/db.server";
import { brandedEmail, escapeHtml, sendMail } from "@/server/mailer.server";
import type { CoinId, NetworkId } from "@/lib/payment-config";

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
  paymentUrl?: string | undefined;
  message?: string | undefined;
};

export function toPublic(d: Donation): PublicDonation {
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
    paymentUrl: d.paymentUrl,
    message: d.statusMessage,
  };
}

export async function updateDonation(id: ObjectId, set: Partial<Donation>) {
  const col = await donations();
  const d = await col.findOneAndUpdate(
    { _id: id },
    { $set: { ...set, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  return toPublic(d!);
}

export function causeTitle(id: string) {
  return causes.find((c) => c.id === id)?.title ?? id;
}

export async function sendThankYou(d: Donation, usd: number) {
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

// Cryptomus (card) status handling, shared by polling and the webhook.
export async function applyCryptomusPayment(
  d: Donation,
  status: string,
  amountUsd?: number,
): Promise<PublicDonation> {
  const s = status.toLowerCase();
  if (s === "paid" || s === "paid_over") {
    const usd =
      amountUsd && Number.isFinite(amountUsd) && amountUsd > 0 ? amountUsd : d.pledgedUsd;
    const confirmed = await updateDonation(d._id, {
      status: "confirmed",
      receivedUsd: usd,
      confirmedAt: new Date(),
      statusMessage: undefined,
    });
    void sendThankYou({ ...d, receivedUsd: usd }, usd);
    return confirmed;
  }
  if (s === "cancel" || s === "fail") {
    return updateDonation(d._id, {
      status: "failed",
      statusMessage: "The card payment was cancelled or failed. You can try again any time.",
    });
  }
  if (s === "wrong_amount") {
    return updateDonation(d._id, {
      status: "awaiting_review",
      statusMessage:
        "We received a payment with a different amount. Our team will review it shortly.",
    });
  }
  return updateDonation(d._id, {
    status: "awaiting_confirmation",
    statusMessage:
      "We're waiting for the payment network to confirm your payment. This page updates automatically.",
  });
}