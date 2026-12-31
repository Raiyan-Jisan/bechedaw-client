# Bechedaw.com client context

The client is a Next.js 16 App Router marketplace for Bechedaw.com. Better Auth
is used only in `client/`; Express verifies JWTs and reads role, seller status,
and ban state from MongoDB.

Public routes include the home page, browse listings, category pages, listing
details, about, contact, terms, unauthorized, and custom not-found UI.
Protected routes include buyer, seller, and admin dashboards with role-aware
navigation and server-side account gates.

Marketplace data comes through `NEXT_PUBLIC_SERVER_URL`. Authentication data
comes from Better Auth and MongoDB. Public registration allows only Buyer
(`user`) and Seller (`seller`) roles; Seller accounts start pending and require
admin approval. Admin accounts must be created through the `create-admin` script
or a controlled database process, never public registration.

Reusable client areas live in `src/app/components`, dashboard components live
in `src/app/dashboard`, and shared API/auth/Mongo helpers live in `src/lib`.
