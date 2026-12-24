// Public crypto wallet addresses shown on the donate page. Nothing in this file
// is secret: the MongoDB URI lives in .env only.
import btc from "cryptocurrency-icons/svg/color/btc.svg?url";
import eth from "cryptocurrency-icons/svg/color/eth.svg?url";
import bnb from "cryptocurrency-icons/svg/color/bnb.svg?url";
import usdc from "cryptocurrency-icons/svg/color/usdc.svg?url";
import sol from "cryptocurrency-icons/svg/color/sol.svg?url";
import xrp from "cryptocurrency-icons/svg/color/xrp.svg?url";
import ltc from "cryptocurrency-icons/svg/color/ltc.svg?url";

// ── Crypto wallets ────────────────────────────────────────────────────
export type CoinId = "BTC" | "ETH" | "BNB" | "USDC" | "SOL" | "XRP" | "LTC";
export type NetworkId = "bitcoin" | "litecoin" | "ethereum" | "bsc" | "base" | "solana" | "xrp";

export type Coin = {
  id: CoinId;
  name: string;
  logo: string;
  address: string;
  networks: { id: NetworkId; label: string }[];
};

const EVM = "0xe6E79641f1C35C024955d147b33731E8C06a82c9";

export const coins: Coin[] = [
  {
    id: "BTC",
    name: "Bitcoin",
    logo: btc,
    address: "bc1qfespnqp4gz74m5jam5j09q48c9d8ugnutavtky",
    networks: [{ id: "bitcoin", label: "Bitcoin" }],
  },
  {
    id: "ETH",
    name: "Ethereum",
    logo: eth,
    address: EVM,
    networks: [{ id: "ethereum", label: "Ethereum (ERC-20)" }],
  },
  {
    id: "BNB",
    name: "BNB",
    logo: bnb,
    address: EVM,
    networks: [{ id: "bsc", label: "BNB Smart Chain (BEP-20)" }],
  },
  {
    id: "USDC",
    name: "USD Coin",
    logo: usdc,
    address: EVM,
    networks: [
      { id: "ethereum", label: "Ethereum (ERC-20)" },
      { id: "bsc", label: "BNB Smart Chain (BEP-20)" },
      { id: "base", label: "Base" },
    ],
  },
  {
    id: "SOL",
    name: "Solana",
    logo: sol,
    address: "E2M2LUPMbJGtXXyB5oiVRBqsVWZGFsy2VVX1nACpkEAz",
    networks: [{ id: "solana", label: "Solana" }],
  },
  {
    id: "XRP",
    name: "XRP",
    logo: xrp,
    address: "rsQTKtVwwn2snvLwT1SHwSwoMPAgC6zk86",
    networks: [{ id: "xrp", label: "XRP Ledger" }],
  },
  {
    id: "LTC",
    name: "Litecoin",
    logo: ltc,
    address: "ltc1q6t2vucmzvg5qll5m0zqp6kwd89mkgw5qxrew2x",
    networks: [{ id: "litecoin", label: "Litecoin" }],
  },
];

export function findCoin(id: string) {
  return coins.find((c) => c.id === id);
}

export type PaymentMethod = "crypto" | "giftcard" | "cryptomus";

export const giftCardProviders: string[] = [
  "Amazon",
  "Apple / iTunes",
  "Google Play",
  "Steam",
  "Xbox",
  "PlayStation Store",
  "Nintendo eShop",
  "Roblox",
  "Fortnite (V-Bucks)",
  "Razer Gold",
  "PaysafeCard",
  "Visa Gift Card",
  "Mastercard Gift Card",
  "American Express Gift Card",
  "Vanilla",
  "Walmart",
  "Target",
  "Best Buy",
  "Costco",
  "Sam's Club",
  "Home Depot",
  "Lowe's",
  "eBay",
  "Etsy",
  "GameStop",
  "Starbucks",
  "Sephora",
  "Nike",
  "Adidas",
  "Macy's",
  "Nordstrom",
  "Kohl's",
  "TJ Maxx",
  "Old Navy",
  "Gap",
  "H&M",
  "Zara",
  "IKEA",
  "Ulta Beauty",
  "Bath & Body Works",
  "DoorDash",
  "Uber / Uber Eats",
  "Instacart",
  "Grubhub",
  "Airbnb",
  "Netflix",
  "Spotify",
  "Hulu",
  "Disney+",
  "HBO Max",
  "Paramount+",
  "Twitch",
  "Discord Nitro",
  "Dunkin'",
  "Domino's",
  "Subway",
  "McDonald's",
  "Chipotle",
  "Taco Bell",
  "Panera Bread",
  "Southwest Airlines",
  "Delta Air Lines",
  "American Airlines",
  "Royal Caribbean",
  "Carnival",
  "Other",
];
