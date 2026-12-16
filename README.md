# Orvella Cares

i want to build a nice website for a charity organization names orvella cares 

theme is green and white nice minimalistic design with curves the image i uploaded is the logo, there shouldbe saction for different kinds that need help like about 7 cards, each card has a reason maybe for cancer people , for kids that are poor and living i the slum, just anyone byt they would be 7 and also these cards should have images, there should be a doate button on each card that takes you where to donate for the kids

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2fe9d247-27cd-46bd-9f1d-f06293c700b0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Database & payments setup

### 1. MongoDB
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. **Database Access** → add a user with a password.
3. **Network Access** → add `0.0.0.0/0` (needed for most hosts), or your server's IP.
4. **Connect → Drivers** → copy the connection string.
5. Paste it into `.env` as `MONGODB_URI` (replace `<password>`).

The `donations` collection and its indexes are created automatically on first use.

### 2. Secret keys
All secrets go in `.env` locally (git-ignored, never commit it) and in your host's
"Environment variables" settings in production.

### 3. Payment methods
| Method | How it's confirmed | What to set |
|---|---|---|
| Crypto (BTC, ETH, BNB, USDC, SOL, XRP, LTC) | Automatically, by checking the donor's transaction on the blockchain | Wallet addresses in `src/lib/payment-config.ts` |
| PayPal + debit/credit card | Automatically, by PayPal | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENV` |
| Coinbase | Automatically, by Coinbase Commerce | `COINBASE_COMMERCE_API_KEY` |
| Zelle | **Manually** in `/admin` (Zelle has no API) | `zelle` details in `src/lib/payment-config.ts` |

A method whose details are missing shows as "(soon)" on the donate page.

### 4. Admin page
Set `ADMIN_PASSWORD` and open `/admin` to confirm Zelle payments (match the `ORV-XXXXXX`
memo against your bank) or anything else waiting for review.

### 5. Hosting
The build targets a Node server (MongoDB needs Node). `npm run build` then
`node --env-file=.env .output/server/index.mjs`. Vercel and Netlify are detected automatically.
Set `SITE_URL` to your real address in production.
