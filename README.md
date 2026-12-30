# Bechedaw.com

Bechedaw.com is a community marketplace for buying and selling pre-loved
goods in Bangladesh. This repository contains the Next.js App Router client
and Better Auth integration; the Express API is maintained separately in
`server/`.

## Current foundation

- Bechedaw visual identity with forest green, saffron, warm off-white, Outfit,
  and Inter
- Responsive navigation, marketplace search entry point, category overview,
  and footer
- Better Auth email/password setup with Buyer (`user`) and Seller (`seller`)
  role validation in the user creation hook
- Cookie-only dashboard route protection and MongoDB user enrichment
- Express API helper and shared loading, error, and 404 UI

Marketplace listings, orders, seller tools, and full dashboards are being
delivered in later stages.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Start the Express API in `server/`.
4. Run `npm run dev`.

## Environment variable names

`BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `MONGODB_DATABASE`,
`NEXT_PUBLIC_SERVER_URL`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
