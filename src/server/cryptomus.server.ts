import { createHash, timingSafeEqual } from "node:crypto";

function keys() {
  return {
    merchant: process.env["CRYPTOMUS_MERCHANT_ID"],
    apiKey: process.env["CRYPTOMUS_API_KEY"],
  };
}

export function cryptomusEnabled() {
  const { merchant, apiKey } = keys();
  return Boolean(merchant && apiKey);
}

function signPayload(payload: string) {
  const apiKey = process.env["CRYPTOMUS_API_KEY"] ?? "";
  return createHash("md5")
    .update(Buffer.from(payload, "utf8").toString("base64") + apiKey)
    .digest("hex");
}

async function post<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const { merchant, apiKey } = keys();
  if (!merchant || !apiKey) throw new Error("Cryptomus is not configured.");
  const payload = JSON.stringify(body);
  const res = await fetch(`https://api.cryptomus.com${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      merchant,
      sign: signPayload(payload),
    },
    body: payload,
  });
  const data = (await res.json().catch(() => null)) as
    | { state?: number; result?: T; message?: string }
    | null;
  if (!res.ok || !data || data.state !== 0 || !data.result) {
    throw new Error(data?.message ?? `Cryptomus responded ${res.status}`);
  }
  return data.result;
}

export type CryptomusPayment = {
  uuid: string;
  url: string;
  address?: string;
  amount?: string;
};

export async function cryptomusCreatePayment(input: {
  amount: string;
  currency: string;
  orderId: string;
  returnUrl: string;
  callbackUrl: string;
}) {
  return post<CryptomusPayment>("/v1/payment", {
    amount: input.amount,
    currency: input.currency,
    order_id: input.orderId,
    url_return: input.returnUrl,
    url_callback: input.callbackUrl,
    is_payment_multiple: true,
    lifetime: 3600,
  });
}

export type CryptomusInfo = {
  uuid: string;
  status: string;
  amount?: string;
  order_id?: string;
};

export async function cryptomusPaymentInfo(uuid?: string, orderId?: string) {
  const body: Record<string, unknown> = {};
  if (uuid) body["uuid"] = uuid;
  if (orderId) body["order_id"] = orderId;
  return post<CryptomusInfo>("/v1/payment/info", body);
}

// Cryptomus signs the JSON body with md5(base64(json) + apiKey). Some
// versions of their docs include the `sign` field in that json, some omit it,
// so we accept either variant.
export function verifyCryptomusWebhook(payload: Record<string, unknown>) {
  const apiKey = process.env["CRYPTOMUS_API_KEY"] ?? "";
  if (!apiKey) return false;
  const provided = typeof payload["sign"] === "string" ? payload["sign"] : "";
  if (!provided) return false;

  const { sign: _sign, ...rest } = payload;
  const candidates = [signPayload(JSON.stringify(rest)), signPayload(JSON.stringify(payload))];
  const a = Buffer.from(provided.toLowerCase());
  return candidates.some((c) => {
    const b = Buffer.from(c);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}