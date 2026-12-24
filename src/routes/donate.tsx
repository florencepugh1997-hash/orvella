import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ArrowLeft, Check, Copy, Heart, Loader2, XCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { causes } from "@/lib/causes";
import { coins, findCoin, giftCardProviders, type CoinId } from "@/lib/payment-config";
import { org } from "@/lib/site-content";
import { pageMeta } from "@/lib/seo";
import { ShareButtons } from "@/components/ShareButtons";
import {
  checkDonation,
  createDonation,
  getCryptoPrices,
  getPaymentAvailability,
  submitCryptoTx,
  type PublicDonation,
} from "@/lib/donations.functions";

export const Route = createFileRoute("/donate")({
  validateSearch: z.object({
    cause: z.string().optional(),
    donation: z.string().optional(),
    amount: z.coerce.number().optional(),
  }),
  head: () =>
    pageMeta({
      title: "Donate: Orvella Cares",
      description: "Make a crypto or gift card donation to an Orvella Cares cause and see exactly what your gift bought.",
      path: "/donate",
    }),
  component: Donate,
});

const amounts = [10, 25, 50, 100];
const inputCls = "mt-2 w-full rounded-lg border border-input bg-background px-4 py-3";
const primaryBtn =
  "w-full rounded-full bg-primary py-4 font-semibold text-primary-foreground transition hover:bg-primary-deep disabled:opacity-60";

function errMsg(e: unknown) {
  return e instanceof Error && e.message
    ? e.message
    : "Sorry, something went wrong. Please try again.";
}

function Steps({ current }: { current: number }) {
  const labels = ["Your details", "Payment", "Confirmation"];
  return (
    <ol className="mb-8 flex items-center gap-2">
      {labels.map((label, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                done || active
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground"
              } ${active ? "ring-4 ring-primary/20" : ""}`}
            >
              {done ? <Check className="h-4 w-4" /> : step}
            </span>
            <span
              className={`hidden text-xs font-semibold sm:block ${
                active ? "text-primary-deep" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
            {i < labels.length - 1 && (
              <span className={`h-0.5 flex-1 rounded ${done ? "bg-primary" : "bg-border"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Donate() {
  const { cause, donation: donationParam, amount: amountParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selected = causes.find((c) => c.id === cause) ?? causes[0]!;

  const [amount, setAmount] = useState(() =>
    typeof amountParam === "number" &&
    Number.isFinite(amountParam) &&
    amountParam >= 1 &&
    amountParam <= 1_000_000
      ? amountParam
      : 25,
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState<"crypto" | "giftcard" | "cryptomus">("crypto");
  const availability = useQuery({
    queryKey: ["payment-availability"],
    queryFn: () => getPaymentAvailability(),
  });
  const cardReady = availability.data?.cryptomus ?? false;
  const [coinId, setCoinId] = useState<CoinId>("BTC");
  const [networkId, setNetworkId] = useState("bitcoin");
  const [giftProvider, setGiftProvider] = useState("");
  const [giftOther, setGiftOther] = useState("");
  const [giftCode, setGiftCode] = useState("");
  const [giftImage, setGiftImage] = useState<string | null>(null);
  const [giftImageError, setGiftImageError] = useState("");
  const [donation, setDonation] = useState<PublicDonation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const giftProviderName = giftProvider === "Other" ? giftOther.trim() : giftProvider;
  const giftValid =
    giftProviderName.length > 0 && (giftCode.trim().length > 0 || Boolean(giftImage));

  const formValid =
    name.trim().length > 0 &&
    /^\S+@\S+\.\S+$/.test(email.trim()) &&
    amount >= 1 &&
    amount <= 1_000_000 &&
    (method !== "giftcard" || giftValid) &&
    (method !== "cryptomus" || cardReady);

  // Resume a donation from the URL (page refresh or a bookmark).
  useEffect(() => {
    if (!donationParam || donation?.id === donationParam) return;
    checkDonation({ data: { id: donationParam } })
      .then(setDonation)
      .catch(() => navigate({ search: { cause } }));
  }, [donationParam]); // eslint-disable-line react-hooks/exhaustive-deps

  function showDonation(d: PublicDonation) {
    setDonation(d);
    if (donationParam !== d.id)
      navigate({ search: { cause: selected.id, donation: d.id }, replace: true });
  }

  async function run(fn: () => Promise<PublicDonation | void>) {
    setBusy(true);
    setError("");
    try {
      const d = await fn();
      if (d) showDonation(d);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  function startOver() {
    setDonation(null);
    setError("");
    navigate({ search: { cause: selected.id } });
  }

  const firstName = name.trim().split(" ")[0] ?? "";
  const step = !donation ? 1 : donation.status === "pending" ? 2 : 3;

  let body: ReactNode;
  if (donation && donation.status !== "pending") {
    body = (
      <StatusView
        donation={donation}
        causeTitle={selected.title}
        donorName={firstName}
        onUpdate={showDonation}
        onStartOver={startOver}
      />
    );
  } else if (donation && donation.method === "cryptomus") {
    body = (
      <CryptomusPayStep
        donation={donation}
        donorName={firstName}
        busy={busy}
        error={error}
        run={run}
        onBack={startOver}
      />
    );
  } else if (donation) {
    body = (
      <PayStep
        donation={donation}
        donorName={firstName}
        busy={busy}
        error={error}
        run={run}
        onBack={startOver}
      />
    );
  } else {
    body = (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(() =>
            createDonation({
              data: {
                donorName: name.trim(),
                email: email.trim(),
                causeId: selected.id,
                amount,
                method,
                coin: method === "crypto" ? coinId : undefined,
                network: method === "crypto" ? networkId : undefined,
                giftCardProvider: method === "giftcard" ? giftProviderName : undefined,
                giftCardCode:
                  method === "giftcard" && giftCode.trim() ? giftCode.trim() : undefined,
                giftCardImage: method === "giftcard" && giftImage ? giftImage : undefined,
              },
            }),
          );
        }}
        className="space-y-6"
      >
        <Steps current={1} />
        <h2 className="font-display text-xl font-bold text-primary-deep">Make a donation</h2>
        <p className="text-sm text-muted-foreground">
          Three short steps: tell us who is giving, pick your payment method, and we handle the
          rest.
        </p>
        <label className="block text-sm font-semibold">
          Cause
          <select
            value={selected.id}
            onChange={(e) => navigate({ search: { cause: e.target.value } })}
            className={inputCls}
          >
            {causes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <div>
          <p className="text-sm font-semibold">Amount (USD)</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {amounts.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAmount(a)}
                className={`rounded-lg border-2 py-3 font-bold transition ${
                  amount === a
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary"
                }`}
              >
                ${a}
              </button>
            ))}
          </div>
          <input
            type="number"
            min={1}
            max={1000000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            aria-label="Custom amount"
            className={`${inputCls} mt-3`}
          />
        </div>
        <fieldset className="rounded-lg border border-border p-5">
          <legend className="px-2 text-sm font-semibold">Who is giving</legend>
          <label className="block text-sm font-semibold">
            Your name
            <input
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
            />
          </label>
          <label className="block text-sm font-semibold">
            Email (kept private)
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </label>
        </fieldset>
        <div>
          <p className="text-sm font-semibold">Payment method</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setMethod("crypto")}
              className={`rounded-lg border-2 py-3 text-sm font-semibold transition ${
                method === "crypto"
                  ? "border-primary bg-secondary text-primary"
                  : "border-border hover:border-primary"
              }`}
            >
              Crypto
            </button>
            <button
              type="button"
              onClick={() => setMethod("giftcard")}
              className={`rounded-lg border-2 py-3 text-sm font-semibold transition ${
                method === "giftcard"
                  ? "border-primary bg-secondary text-primary"
                  : "border-border hover:border-primary"
              }`}
            >
              Gift card
            </button>
            <button
              type="button"
              onClick={() => setMethod("cryptomus")}
              disabled={!cardReady}
              title={cardReady ? "Pay with a debit or credit card" : "Card payments are not set up yet"}
              className={`rounded-lg border-2 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                method === "cryptomus"
                  ? "border-primary bg-secondary text-primary"
                  : "border-border hover:border-primary"
              }`}
            >
              Card
            </button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {method === "cryptomus"
              ? "Pay securely with a debit or credit card through Cryptomus."
              : cardReady
                ? "Crypto, gift card, or card — pick whichever is easiest for you."
                : "Card payments are being set up right now. Crypto and gift cards work today."}
          </p>
        </div>
        {method === "crypto" ? (
          <CoinPicker
            coinId={coinId}
            networkId={networkId}
            onChange={(c, n) => {
              setCoinId(c);
              setNetworkId(n);
            }}
          />
        ) : method === "giftcard" ? (
          <GiftCardPicker
            provider={giftProvider}
            onProvider={(p) => {
              setGiftProvider(p);
              setGiftImageError("");
            }}
            other={giftOther}
            onOther={setGiftOther}
            code={giftCode}
            onCode={setGiftCode}
            image={giftImage}
            onImage={setGiftImage}
            error={giftImageError}
            onError={setGiftImageError}
          />
        ) : null}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button type="submit" disabled={busy || !formValid} className={primaryBtn}>
          {busy
            ? "One moment…"
            : method === "giftcard"
              ? `Submit gift card for $${amount}`
              : method === "cryptomus"
                ? `Continue to card payment of $${amount}`
                : `Continue and donate $${amount}`}
        </button>
      </form>
    );
  }

  return (
    <div className="min-h-screen bg-secondary font-sans text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/">
          <img src="/orvellalogo.png" alt="Orvella Cares" className="h-14 w-auto" />
        </Link>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
      </header>
      <main className="mx-auto grid max-w-5xl gap-8 px-6 pb-20 md:grid-cols-2">
        <div className="h-fit overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border">
          <img
            src={selected.image}
            alt={selected.title}
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="p-8">
            <p className="text-sm font-semibold text-primary">You are supporting</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-primary-deep">
              {selected.title}
            </h1>
            <p className="mt-3 text-muted-foreground">{selected.text}</p>
            <h2 className="mt-6 font-display text-lg font-bold text-primary-deep">
              About this cause
            </h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{selected.longText}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-card p-8 shadow-sm ring-1 ring-border">
          {donation && <Steps current={step} />}
          {body}
        </div>
      </main>
    </div>
  );
}

function CoinPicker({
  coinId,
  networkId,
  onChange,
}: {
  coinId: CoinId;
  networkId: string;
  onChange: (c: CoinId, n: string) => void;
}) {
  const coin = findCoin(coinId)!;
  return (
    <div>
      <p className="text-sm font-semibold">Choose a coin</p>
      <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7 md:grid-cols-4 lg:grid-cols-7">
        {coins.map((c) => (
          <button
            type="button"
            key={c.id}
            onClick={() => onChange(c.id, c.networks[0]!.id)}
            title={c.name}
            className={`flex flex-col items-center gap-1 rounded-lg border-2 py-2 text-xs font-bold transition ${
              coinId === c.id
                ? "border-primary bg-secondary"
                : "border-border hover:border-primary"
            }`}
          >
            <img src={c.logo} alt="" className="h-7 w-7" />
            {c.id}
          </button>
        ))}
      </div>
      {coin.networks.length > 1 && (
        <label className="mt-3 block text-sm font-semibold">
          Network
          <select
            value={networkId}
            onChange={(e) => onChange(coinId, e.target.value)}
            className={inputCls}
          >
            {coin.networks.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

async function fileToDataUrl(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("That file is not a valid image."));
    image.src = dataUrl;
  });
  const max = 900;
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.75);
}

function GiftCardPicker({
  provider,
  onProvider,
  other,
  onOther,
  code,
  onCode,
  image,
  onImage,
  error,
  onError,
}: {
  provider: string;
  onProvider: (p: string) => void;
  other: string;
  onOther: (v: string) => void;
  code: string;
  onCode: (v: string) => void;
  image: string | null;
  onImage: (v: string | null) => void;
  error: string;
  onError: (v: string) => void;
}) {
  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold">
        Gift card provider
        <select
          value={provider}
          onChange={(e) => onProvider(e.target.value)}
          className={inputCls}
        >
          <option value="">Select provider…</option>
          {giftCardProviders.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      {provider === "Other" && (
        <label className="block text-sm font-semibold">
          Provider name
          <input
            value={other}
            onChange={(e) => onOther(e.target.value)}
            maxLength={80}
            placeholder="e.g. Acme Store Gift Card"
            className={inputCls}
          />
        </label>
      )}
      <label className="block text-sm font-semibold">
        Gift card code
        <input
          value={code}
          onChange={(e) => onCode(e.target.value)}
          maxLength={200}
          placeholder="e.g. XXXX-XXXX-XXXX-XXXX"
          className={inputCls}
        />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">
          Or leave the code empty and upload a photo of the card below.
        </span>
      </label>
      <div>
        <p className="text-sm font-semibold">Upload a photo of the gift card (optional)</p>
        {image ? (
          <div className="mt-2 flex items-center gap-3">
            <img
              src={image}
              alt="Gift card"
              className="h-24 rounded-lg border border-border object-cover"
            />
            <button
              type="button"
              onClick={() => onImage(null)}
              className="text-sm font-semibold text-destructive"
            >
              Remove photo
            </button>
          </div>
        ) : (
          <label className="mt-2 flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border px-4 py-6 text-sm font-semibold text-muted-foreground transition hover:border-primary">
            Tap to choose a photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                onError("");
                fileToDataUrl(file)
                  .then((url) => onImage(url))
                  .catch((err: unknown) =>
                    onError(err instanceof Error ? err.message : "Could not read the image."),
                  );
              }}
            />
          </label>
        )}
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        <p className="mt-1 text-xs text-muted-foreground">
          Photos are downscaled before upload and kept private to our team.
        </p>
      </div>
    </div>
  );
}

// ── Step 2: pay ───────────────────────────────────────────────────────
function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-3">
        <code className="min-w-0 flex-1 break-all text-sm">{value}</code>
        <button
          type="button"
          aria-label={`Copy ${label}`}
          className="shrink-0 text-primary"
          onClick={() => {
            void navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}

function PayStep({
  donation,
  donorName,
  busy,
  error,
  run,
  onBack,
}: {
  donation: PublicDonation;
  donorName: string;
  busy: boolean;
  error: string;
  run: (fn: () => Promise<PublicDonation | void>) => Promise<void>;
  onBack: () => void;
}) {
  const [input, setInput] = useState("");
  const prices = useQuery({
    queryKey: ["crypto-prices"],
    queryFn: () => getCryptoPrices(),
    refetchInterval: 60_000,
  });
  const coin = findCoin(donation.coin!)!;
  const network = coin.networks.find((n) => n.id === donation.network)!;
  const price = prices.data?.[coin.id];
  const approx = price
    ? (donation.pledgedUsd / price).toPrecision(6).replace(/\.?0+$/, "")
    : null;

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        void run(() => submitCryptoTx({ data: { id: donation.id, txHash: input } }));
      }}
    >
      <button type="button" onClick={onBack} className="text-sm font-semibold text-primary">
        ← Change details
      </button>
      <div className="flex items-center gap-3">
        <img src={coin.logo} alt={coin.name} className="h-10 w-10" />
        <div>
          <h2 className="font-display text-xl font-bold text-primary-deep">
            {donorName ? `Thanks, ${donorName}. Send ` : "Send "}
            {coin.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            ${donation.pledgedUsd}
            {approx && (
              <>
                {" "}
                ≈{" "}
                <strong>
                  {approx} {coin.id}
                </strong>
              </>
            )}
          </p>
        </div>
      </div>
      <p className="rounded-lg bg-secondary px-4 py-3 text-sm">
        Only send <strong>{coin.id}</strong> on the <strong>{network.label}</strong> network.
        Anything else may be lost.
      </p>
      <div className="flex justify-center rounded-lg bg-white p-4">
        <QRCodeSVG
          value={coin.address}
          size={176}
          imageSettings={{ src: coin.logo, height: 36, width: 36, excavate: true }}
        />
      </div>
      <CopyField label={`${coin.id} address`} value={coin.address} />
      <label className="block text-sm font-semibold">
        After sending, paste your transaction ID (hash)
        <input
          required
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. 0x3a1f… or a block explorer link"
          className={inputCls}
        />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">
          Find it in your wallet or exchange under the transaction details (called "TxID", "hash"
          or "signature").
        </span>
      </label>
      {(error || donation.message) && (
        <p className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || donation.message}
        </p>
      )}
      <button type="submit" disabled={busy || !input.trim()} className={primaryBtn}>
        {busy ? "Checking the blockchain…" : "I've paid"}
      </button>
    </form>
  );
}

function CryptomusPayStep({
  donation,
  donorName,
  busy,
  error,
  run,
  onBack,
}: {
  donation: PublicDonation;
  donorName: string;
  busy: boolean;
  error: string;
  run: (fn: () => Promise<PublicDonation | void>) => Promise<void>;
  onBack: () => void;
}) {
  const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    donation.pledgedUsd,
  );
  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="text-sm font-semibold text-primary">
        ← Change details
      </button>
      <div>
        <h2 className="font-display text-xl font-bold text-primary-deep">
          {donorName ? `Thanks, ${donorName}. ` : ""}Pay {amount} by card
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You will be taken to Cryptomus, our secure payment partner, to pay with a debit or credit
          card. Crypto is accepted there too. After paying you come back here automatically and we
          confirm your donation.
        </p>
      </div>
      {donation.paymentUrl && (
        <a
          href={donation.paymentUrl}
          className={`${primaryBtn} block text-center`}
          rel="noreferrer"
        >
          Continue to secure payment
        </a>
      )}
      {(error || donation.message) && (
        <p className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || donation.message}
        </p>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => void run(() => checkDonation({ data: { id: donation.id } }))}
        className="w-full rounded-full border border-border py-4 font-semibold text-foreground transition hover:border-foreground disabled:opacity-60"
      >
        {busy ? "Checking…" : "I've completed the payment"}
      </button>
    </div>
  );
}

// ── Step 3: status ────────────────────────────────────────────────────
function StatusView({
  donation,
  causeTitle,
  donorName,
  onUpdate,
  onStartOver,
}: {
  donation: PublicDonation;
  causeTitle: string;
  donorName: string;
  onUpdate: (d: PublicDonation) => void;
  onStartOver: () => void;
}) {
  const [checking, setChecking] = useState(false);
  const recheck = async () => {
    setChecking(true);
    try {
      onUpdate(await checkDonation({ data: { id: donation.id } }));
    } finally {
      setChecking(false);
    }
  };

  // Keep checking automatically while the blockchain is still confirming.
  useEffect(() => {
    if (donation.status !== "awaiting_confirmation") return;
    const t = setInterval(() => void recheck(), 20_000);
    return () => clearInterval(t);
  }, [donation.status, donation.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const wrap = (icon: ReactNode, title: string, children: ReactNode) => (
    <div className="flex h-full flex-col items-center justify-center text-center">
      {icon}
      <h2 className="mt-4 font-display text-2xl font-bold text-primary-deep">{title}</h2>
      {children}
    </div>
  );

  if (donation.status === "confirmed") {
    const usd = donation.receivedUsd ?? donation.pledgedUsd;
    return wrap(
      <Heart className="h-14 w-14 fill-primary text-primary" />,
      "Payment confirmed!",
      <>
        <p className="mt-2 text-lg font-semibold text-primary">
          Thank you{donorName ? `, ${donorName}` : ""}.
        </p>
        <p className="mt-2 text-muted-foreground">
          We received ${usd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          {donation.cryptoAmount && donation.coin
            ? ` (${donation.cryptoAmount} ${donation.coin})`
            : ""}{" "}
          for {causeTitle}. It means the world.
        </p>
        <div className="mt-5 flex flex-col items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Share the cause
          </p>
          <ShareButtons
            url={org.domain}
            text="I just donated to Orvella Cares — every gift is receipted. Join me:"
          />
        </div>
        <Link
          to="/"
          className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
        >
          Back home
        </Link>
      </>,
    );
  }
  if (donation.status === "awaiting_confirmation") {
    return wrap(
      <Loader2 className="h-14 w-14 animate-spin text-primary" />,
      "Checking your payment…",
      <>
        <p className="mt-2 text-muted-foreground">{donation.message}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          This page checks again automatically. You can leave it open.
        </p>
        <button
          type="button"
          onClick={() => void recheck()}
          disabled={checking}
          className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {checking ? "Checking…" : "Check now"}
        </button>
      </>,
    );
  }
  if (donation.status === "awaiting_review") {
    return wrap(
      <Check className="h-14 w-14 text-primary" />,
      "Thank you!",
      <>
        <p className="mt-2 text-muted-foreground">{donation.message}</p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
        >
          Back home
        </Link>
      </>,
    );
  }
  return wrap(
    <XCircle className="h-14 w-14 text-destructive" />,
    "Payment not completed",
    <>
      <p className="mt-2 text-muted-foreground">{donation.message}</p>
      <button
        type="button"
        onClick={onStartOver}
        className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
      >
        Try again
      </button>
    </>,
  );
}