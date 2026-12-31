# Bechedaw.com

Bechedaw.com is a community marketplace for buying and selling useful,
pre-loved goods in Bangladesh.

**Live URL:** https://bechedaw-client-iota.vercel.app

**API URL:** https://bechedaw-server-black.vercel.app`

## Features

- Browse, search, filter, and paginate active listings and categories.
- Buyer and seller registration, seller application review, and role-aware dashboards.
- Seller listing management and administrator moderation.
- BDT-priced orders with Stripe Checkout, delivery tracking, and buyer reviews.
- Wishlist, dashboard notifications, aggregation-based analytics, and admin tools.
- Grounded Bechedaw Assistant that retrieves current public listings before responding.

## Stack and Technologies

- Next.js 16.5.0 (App Router)
- React 19.3.1
- JavaScript (ES6+)
- Tailwind CSS 4.3.3
- daisyUI 5.8.3
- Better Auth 1.7.29 for authentication
- MongoDB Node.js Driver 7.10.0
- Express 5 API
- jose for JWT/JWKS verification
- Stripe Checkout for payment processing
- Google GenAI for the AI Shopping Assistant
- Framer Motion for animations
- React Icons, react-hot-toast, and SweetAlert2
## Repositories and layout

The client and server are separate Git repositories; run commands from the
relevant directory.

```text
client/
  src/app/                 App Router pages and dashboard screens
  src/app/components/      Shared navigation, footer, and assistant
  src/lib/                 Auth, API, formatting, and Mongo helpers
  public/                  Static assets
server/
  src/modules/             Express route/controller/service/model modules
  src/config/              Environment, MongoDB, and Stripe setup
  src/middlewares/         JWT verification and role gates
  server.js                Local HTTP server
```

## Run locally

1. In `server/`, run `npm install`, copy `.env.example` to `.env`, and set the
   required variables.
2. In `client/`, run `npm install`, copy `.env.example` to `.env.local`, and
   set the required variables.
3. Start the API with `npm run dev` in `server/`.
4. In a separate terminal, run `npm run dev` in `client/`.
5. Optionally run `npm run seed` in `server/` to add eight categories,
   fourteen approved listings, and demo seller records.

Never commit `.env`, `.env.local`, or other secret-bearing environment files.
The seed creates no password accounts.

## Environment variable names

Client: `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`,
`MONGODB_DATABASE`, `NEXT_PUBLIC_SERVER_URL`, `GOOGLE_CLIENT_ID`, and
`GOOGLE_CLIENT_SECRET`.

Server: `PORT`, `NODE_ENV`, `MONGODB_URI`, `MONGODB_DATABASE`, `CLIENT_URL`,
`JWT_ISSUER`, `JWT_AUDIENCE`, `IMGBB_API_KEY`, `STRIPE_SECRET_KEY`,
`BDT_PER_USD`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`, and `GEMINI_MODEL`. `GEMINI_MODEL` defaults
to `gemini-2.5-flash`. JWT issuer/audience default to `CLIENT_URL`; do not
set localhost values in production.

## Roles and Test Accounts

The platform supports three user roles:

- **Buyer (`user`):** Can browse listings, place orders, review delivered purchases, and manage a wishlist.
- **Seller (`seller`):** Can manage listings and seller activities after the seller application is approved.
- **Admin (`admin`):** Can manage users, listings, seller applications, orders, and platform activities.

### Demo Login Credentials

Use the following accounts to explore the deployed application:

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin3.demo@bechedaw.test | Admin12345demo |
| Buyer | buyer.demo@bechedaw.test | BechedawBuyer#2026 |
| Seller | seller.demo@bechedaw.test | BechedawSeller#2026lastday |

**Note:** These are dedicated demonstration accounts. Seller dashboard access depends on the seller approval status.

## Assistant Behavior

The Bechedaw Assistant helps users discover products available on the marketplace through a grounded AI-powered chat experience.

- Accepts user messages up to 1,000 characters and up to six recent conversation messages.
- Applies an in-memory rate limit of 10 requests per IP address per 10 minutes.
- Searches only approved and non-removed marketplace listings.
- Sends Gemini safe listing fields and bounded intent summaries instead of raw user messages or conversation history.
- Does not forward credential-like current messages to Gemini.
- Returns matching listing cards using the exact MongoDB listing records.
- Instructs the AI not to invent product titles, prices, or availability.
- Provides a friendly fallback response and any verified listing matches if Gemini is unavailable or its API key is not configured.

## API overview

The Express API is rooted at `NEXT_PUBLIC_SERVER_URL`. Public resources include
`GET /api/categories`, `GET /api/listings`, listing reviews, featured reviews,
and `POST /api/assistant/chat`. Authenticated resources include user profiles,
seller applications, seller listing tools, wishlist, notifications, and
buyer/seller/admin dashboards. Orders and payments are served by
`/api/orders` and `/api/payments`; admin management routes are under the
corresponding `/admin` resource paths.

## Stripe flow

The API reads the listing price from MongoDB when creating an order and
Checkout Session. Stripe Checkout charges in USD using
`ceil(priceBdt / BDT_PER_USD)` (minimum USD 1; default conversion 120 BDT/USD).
The success page asks the API to retrieve and verify the Stripe session,
metadata, buyer, amount, and currency. The server transactionally records the
payment and order and marks the listing sold. The server also accepts a
signature-verified `checkout.session.completed` webhook, so closing the success
tab cannot prevent payment confirmation. A cancel returns the buyer to a retryable pending order.

## Four implementation challenges

1. **Trustworthy roles:** Better Auth creates only buyers and pending sellers;
   the Express API verifies JWTs and reads role/ban status from MongoDB.
2. **Marketplace lifecycle:** Listings move through seller submission and
   admin review while public filtering and pagination stay database-backed.
3. **Payment integrity:** Server-side Stripe verification and conditional
   MongoDB updates prevent client-supplied prices and duplicate sales.
4. **Useful data and assistance:** Aggregation pipelines power dashboards;
   the assistant searches available listings first, returns verified listing
   cards, and sends Gemini bounded marketplace-intent summaries rather than
   raw chat history.

## Main packages

`next`, `react`, `react-dom`, `better-auth`, `@better-auth/mongo-adapter`,
`mongodb`, `tailwindcss`, `daisyui`, `framer-motion`, `react-icons`,
`react-hot-toast`, and `sweetalert2`.

## Create a local admin test account

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` in a local
`.env.local`, then run `npm run create-admin`. The script uses Better Auth to
create or reuse the test identity and promotes that account to `admin` directly
in MongoDB. The script never prints or commits credentials.
