# Bechedaw.com client context

## Foundation

- Next.js App Router and React run in `client/`; Express and MongoDB run in
  `server/` as a separate repository.
- Better Auth is the only client authentication system. Its user creation
  hook permits only `user` (Buyer) and `seller` (Seller), never `admin`.
- Seller registrations start with `sellerStatus: "pending"`. Role, seller
  status, and ban status are not client-editable fields.
- `src/proxy.js` uses only Better Auth's `getSessionCookie` for dashboard
  routing. `getServerUser` enriches the session from MongoDB and retries once
  on errors.
- The MongoDB client is cached process-wide; `getDbHandle` avoids an eager
  database connection during build.

## Current routes

- `/` — Bechedaw marketplace landing page
- `/listings`, `/categories`, `/about`, `/contact` — Stage 1 route foundation
- `/sign-in`, `/sign-up` — Better Auth entry points
- `/dashboard` — Protected account placeholder
- Custom loading, error, and not-found UI

The listing, order, seller, and full dashboard workflows are later-stage work.
