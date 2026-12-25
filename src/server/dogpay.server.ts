import { createHmac, timingSafeEqual } from "node:crypto";

function config() {
  return {
    appId: process.env["DOGPAY_APP_ID"]?.trim(),
    secret: process.env["DOGPAY_APP_SECRET"]?.trim(),
    base: (process.env["DOGPAY_API_BASE"]?.trim() || "https://api.dogpay.com").replace(
      /\/$/,
      "",
    ),
    currencyConfigId: process.env["DOGPAY_CURRENCY_CONFIG_ID"]?.trim(),
    webhookSecret:
      process.env["DOGPAY_WEBHOOK_SECRET"]?.trim() || process.env["DOGPAY_APP_SECRET"]?.trim(),
  };
}

export function dogpayEnabled() {
  const { appId, secret } = config();
  return Boolean(appId && secret);
}

type TokenResponse = {
  code?: number;
  message?: string;
  data?: { access_token?: string; expires_in?: number; token_type?: string };
};

let tokenCache: { token: string; expiresAt: number } | undefined;

async function getAccessToken(): Promise<string> {
  const { appId, secret, base } = config();
  if (!appId || !secret) throw new Error("DogPay is not configured.");
  if (tokenCache && Date.now() < tokenCache.expiresAt - 5 * 60 * 1000) return tokenCache.token;

  const res = await fetch(`${base}/open-api/v1/auth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grant_type: "client_credential", appid: appId, secret }),
  });
  const json = (await res.json().catch(() => null)) as TokenResponse | null;
  const token = json?.data?.access_token;
  if (!res.ok || !json || (json.code !== 0 && json.code !== 200) || !token) {
    throw new Error(json?.message ?? `DogPay auth responded ${res.status}`);
  }
  const ttlMs = (json.data?.expires_in ?? 3600) * 1000;
  tokenCache = { token, expiresAt: Date.now() + ttlMs };
  return token;
}

async function dogpayRequest<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const { base } = config();
  const token = await getAccessToken();
  const init: RequestInit = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
  };
  if (body !== undefined) init.body = JSON.stringify(body);
  const res = await fetch(`${base}${path}`, init);
  const json = (await res.json().catch(() => null)) as
    | { code?: number; message?: string; data?: T }
    | null;
  if (!res.ok || !json || (json.code !== 0 && json.code !== 200) || json.data === undefined) {
    throw new Error(json?.message ?? `DogPay responded ${res.status}`);
  }
  return json.data;
}

type CurrencyConfig = {
  id: string;
  pay_channel?: string;
  currency?: string;
  chain?: string;
  status?: string;
};

let configCache: { id: string; expiresAt: number } | undefined;

async function resolveCurrencyConfigId(): Promise<string> {
  const { currencyConfigId } = config();
  if (currencyConfigId) return currencyConfigId;
  if (configCache && Date.now() < configCache.expiresAt) return configCache.id;

  const list = await dogpayRequest<CurrencyConfig[]>("GET", "/open-api/v1/pay/currency-config");
  const active = (list ?? []).filter((c) => c.status === "active");
  if (active.length === 0) throw new Error("DogPay has no active payment currency configuration.");
  const pick =
    active.find((c) => c.currency === "USDT" && c.chain === "Tron") ??
    active.find((c) => c.currency === "USDC") ??
    active[0]!;
  configCache = { id: pick.id, expiresAt: Date.now() + 10 * 60 * 1000 };
  return pick.id;
}

export type DogpayOrder = {
  id: string;
  idNo?: string;
  status: "pending" | "completed" | "failed" | string;
  callId?: string;
  amount?: string | number;
  usdAmount?: string | number;
  payUrl?: string;
};

export async function dogpayCreateOrder(input: {
  amount: string;
  orderId: string;
  goodsName: string;
  successUrl: string;
  failureUrl: string;
}) {
  const currencyConfigId = await resolveCurrencyConfigId();
  const data = await dogpayRequest<{
    transaction?: DogpayOrder;
    payInfo?: { payUrl?: string; expireTime?: number };
  }>("POST", "/open-api/v1/pay", {
    orderAmount: input.amount,
    payChannel: "pay_002",
    currencyConfigId,
    goodsName: input.goodsName,
    callId: input.orderId,
    successUrl: input.successUrl,
    failureUrl: input.failureUrl,
  });
  const id = data.transaction?.id;
  const payUrl = data.payInfo?.payUrl ?? data.transaction?.payUrl;
  if (!id || !payUrl) throw new Error("DogPay did not return a payment link.");
  return { id, payUrl, status: data.transaction?.status ?? "pending" };
}

export async function dogpayGetOrder(callId: string): Promise<DogpayOrder | null> {
  const query = new URLSearchParams({ callId, take: "1" });
  const data = await dogpayRequest<{ list?: DogpayOrder[] }>(
    "GET",
    `/open-api/v1/pay?${query.toString()}`,
  );
  return data.list?.[0] ?? null;
}

// DogPay signs every webhook with HMAC-SHA512 over the raw JSON body, using
// your API key (or webhook secret), sent in the `wh-signature` header.
export function verifyDogpayWebhook(rawBody: string, signature: string | null) {
  const { webhookSecret } = config();
  if (!webhookSecret || !signature) return false;
  const computed = createHmac("sha512", webhookSecret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(computed.toLowerCase());
  const b = Buffer.from(signature.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}