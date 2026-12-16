/* eslint-disable @typescript-eslint/no-explicit-any -- loosely typed JSON from external APIs */
// Checks a crypto transaction on its blockchain using free public APIs (no keys needed).
// Each endpoint can be swapped for your own provider via the env vars noted below.
import { findCoin, type CoinId, type NetworkId } from "@/lib/payment-config";

export type VerifyResult =
  | { state: "confirmed"; amount: number; time: Date }
  | { state: "unconfirmed"; message: string }
  | { state: "invalid"; message: string };

const env = (k: string, fallback: string) => process.env[k] || fallback;

const RPC: Record<"ethereum" | "bsc" | "base", string> = {
  ethereum: env("ETH_RPC_URL", "https://ethereum-rpc.publicnode.com"),
  bsc: env("BSC_RPC_URL", "https://bsc-rpc.publicnode.com"),
  base: env("BASE_RPC_URL", "https://base-rpc.publicnode.com"),
};

const USDC_CONTRACT: Record<"ethereum" | "bsc" | "base", { address: string; decimals: number }> = {
  ethereum: { address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", decimals: 6 },
  bsc: { address: "0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d", decimals: 18 },
  base: { address: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913", decimals: 6 },
};

const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

async function getJson(url: string, init?: RequestInit): Promise<{ status: number; body: any }> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
  const text = await res.text();
  let body: any = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* plain text */
  }
  return { status: res.status, body };
}

async function rpc(url: string, method: string, params: unknown[]) {
  const { body } = await getJson(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (body?.error)
    throw new Error(`${method}: ${body.error.message ?? JSON.stringify(body.error)}`);
  return body?.result;
}

/** Divide a raw integer amount by 10^decimals without losing precision first. */
function toUnits(raw: bigint, decimals: number) {
  const base = 10n ** BigInt(decimals);
  return Number(raw / base) + Number(raw % base) / Number(base);
}

// ── Bitcoin & Litecoin (mempool.space-style API) ──────────────────────
export async function verifyUtxo(apiBase: string, txid: string, address: string): Promise<VerifyResult> {
  if (!/^[0-9a-f]{64}$/i.test(txid))
    return { state: "invalid", message: "That doesn't look like a valid transaction ID." };
  const { status, body } = await getJson(`${apiBase}/tx/${txid}`);
  if (status === 404 || status === 400)
    return {
      state: "unconfirmed",
      message: "We can't see this transaction yet. If you just sent it, give it a minute.",
    };
  if (status !== 200) throw new Error(`explorer returned ${status}`);
  const sats = (body.vout as { scriptpubkey_address?: string; value: number }[])
    .filter((o) => o.scriptpubkey_address === address)
    .reduce((s, o) => s + o.value, 0);
  if (sats === 0)
    return {
      state: "invalid",
      message: "This transaction didn't send anything to our wallet address.",
    };
  if (!body.status?.confirmed)
    return {
      state: "unconfirmed",
      message:
        "We found your transaction. It's waiting for its first network confirmation (usually 10–30 minutes).",
    };
  return { state: "confirmed", amount: sats / 1e8, time: new Date(body.status.block_time * 1000) };
}

// ── EVM chains: ETH, BNB, USDC ────────────────────────────────────────
export async function verifyEvm(
  network: "ethereum" | "bsc" | "base",
  coin: CoinId,
  txHash: string,
  address: string,
): Promise<VerifyResult> {
  if (!/^0x[0-9a-f]{64}$/i.test(txHash))
    return {
      state: "invalid",
      message: "That doesn't look like a valid transaction hash (it should start with 0x).",
    };
  const url = RPC[network];
  const tx = await rpc(url, "eth_getTransactionByHash", [txHash]);
  if (!tx)
    return {
      state: "unconfirmed",
      message:
        "We can't see this transaction yet. Check you picked the right network, or wait a minute.",
    };
  if (!tx.blockNumber)
    return {
      state: "unconfirmed",
      message: "We found your transaction. It's waiting to be included in a block.",
    };
  const receipt = await rpc(url, "eth_getTransactionReceipt", [txHash]);
  if (!receipt)
    return {
      state: "unconfirmed",
      message: "Your transaction is being processed. Try again in a moment.",
    };
  if (receipt.status !== "0x1")
    return {
      state: "invalid",
      message: "This transaction failed on the blockchain, so no funds were sent.",
    };

  const me = address.toLowerCase();
  let amount = 0;
  if (coin === "USDC") {
    const token = USDC_CONTRACT[network];
    const padded = "0x" + me.slice(2).padStart(64, "0");
    for (const log of receipt.logs as { address: string; topics: string[]; data: string }[]) {
      if (
        log.address.toLowerCase() === token.address &&
        log.topics[0] === TRANSFER_TOPIC &&
        log.topics[2]?.toLowerCase() === padded
      ) {
        amount += toUnits(BigInt(log.data), token.decimals);
      }
    }
  } else if (tx.to?.toLowerCase() === me) {
    amount = toUnits(BigInt(tx.value), 18);
  }
  if (amount === 0)
    return {
      state: "invalid",
      message: `This transaction didn't send ${coin} to our wallet on this network.`,
    };

  const block = await rpc(url, "eth_getBlockByNumber", [tx.blockNumber, false]);
  return { state: "confirmed", amount, time: new Date(Number(BigInt(block.timestamp)) * 1000) };
}

// ── Solana ─────────────────────────────────────────────────────────────
export async function verifySolana(sig: string, address: string): Promise<VerifyResult> {
  if (!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(sig))
    return {
      state: "invalid",
      message: "That doesn't look like a valid Solana transaction signature.",
    };
  const url = env("SOLANA_RPC_URL", "https://api.mainnet-beta.solana.com");
  const tx = await rpc(url, "getTransaction", [
    sig,
    { encoding: "jsonParsed", maxSupportedTransactionVersion: 0, commitment: "confirmed" },
  ]);
  if (!tx)
    return {
      state: "unconfirmed",
      message: "We can't see this transaction yet. If you just sent it, give it a minute.",
    };
  if (tx.meta?.err)
    return {
      state: "invalid",
      message: "This transaction failed on the blockchain, so no funds were sent.",
    };
  const keys = (tx.transaction.message.accountKeys as { pubkey: string }[]).map((k) => k.pubkey);
  const i = keys.indexOf(address);
  const lamports = i < 0 ? 0 : tx.meta.postBalances[i] - tx.meta.preBalances[i];
  if (lamports <= 0)
    return { state: "invalid", message: "This transaction didn't send SOL to our wallet address." };
  return { state: "confirmed", amount: lamports / 1e9, time: new Date(tx.blockTime * 1000) };
}

// ── XRP Ledger ────────────────────────────────────────────────────────
export async function verifyXrp(hash: string, address: string): Promise<VerifyResult> {
  if (!/^[0-9a-f]{64}$/i.test(hash))
    return { state: "invalid", message: "That doesn't look like a valid XRP transaction hash." };
  const url = env("XRP_RPC_URL", "https://xrplcluster.com/");
  const { body } = await getJson(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      method: "tx",
      params: [{ transaction: hash.toUpperCase(), binary: false }],
    }),
  });
  const r = body?.result;
  if (!r || r.error === "txnNotFound")
    return {
      state: "unconfirmed",
      message: "We can't see this transaction yet. If you just sent it, give it a minute.",
    };
  if (r.error) throw new Error(`xrpl: ${r.error}`);
  const tx = r.tx_json ?? r;
  if (tx.TransactionType !== "Payment" || tx.Destination !== address)
    return {
      state: "invalid",
      message: "This transaction wasn't an XRP payment to our wallet address.",
    };
  if (!r.validated)
    return {
      state: "unconfirmed",
      message: "We found your payment. It's waiting for the ledger to validate it (a few seconds).",
    };
  if (r.meta?.TransactionResult !== "tesSUCCESS")
    return { state: "invalid", message: "This payment failed on the XRP Ledger." };
  const delivered = r.meta.delivered_amount ?? r.meta.DeliveredAmount;
  if (typeof delivered !== "string")
    return { state: "invalid", message: "This payment wasn't in XRP." };
  const rippleEpoch = 946684800;
  return {
    state: "confirmed",
    amount: Number(delivered) / 1e6,
    time: new Date(((tx.date ?? r.date) + rippleEpoch) * 1000),
  };
}

export async function verifyCryptoTx(
  coinId: CoinId,
  network: NetworkId,
  txHash: string,
): Promise<VerifyResult> {
  const coin = findCoin(coinId);
  if (!coin || !coin.networks.some((n) => n.id === network))
    return { state: "invalid", message: "Unsupported coin or network." };
  switch (network) {
    case "bitcoin":
      return verifyUtxo(env("BTC_API_URL", "https://mempool.space/api"), txHash, coin.address);
    case "litecoin":
      return verifyUtxo(env("LTC_API_URL", "https://litecoinspace.org/api"), txHash, coin.address);
    case "ethereum":
    case "bsc":
    case "base":
      return verifyEvm(network, coinId, txHash, coin.address);
    case "solana":
      return verifySolana(txHash, coin.address);
    case "xrp":
      return verifyXrp(txHash, coin.address);
  }
}

// ── USD prices (CoinGecko, free) ──────────────────────────────────────
const GECKO_IDS: Record<CoinId, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  BNB: "binancecoin",
  USDC: "usd-coin",
  SOL: "solana",
  XRP: "ripple",
  LTC: "litecoin",
};
let priceCache: { at: number; prices: Record<CoinId, number> } | undefined;

export async function usdPrices(): Promise<Record<CoinId, number>> {
  if (priceCache && Date.now() - priceCache.at < 60_000) return priceCache.prices;
  const ids = Object.values(GECKO_IDS).join(",");
  const { status, body } = await getJson(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`,
  );
  if (status !== 200) throw new Error(`price API returned ${status}`);
  const prices = Object.fromEntries(
    (Object.entries(GECKO_IDS) as [CoinId, string][]).map(([coin, id]) => [
      coin,
      coin === "USDC" ? 1 : Number(body[id]?.usd),
    ]),
  ) as Record<CoinId, number>;
  priceCache = { at: Date.now(), prices };
  return prices;
}
