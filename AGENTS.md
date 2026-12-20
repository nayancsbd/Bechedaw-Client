# AGENTS.md - Bechedaw.com (Agent Rulebook)

> Read this file AND `PROGRESS.md` at the start of every session. This file = rules. `PROGRESS.md` = live status.
> Copy this file to the root of BOTH repos (`bechedaw-server`, `bechedaw-client`).

## 1. Project

Bechedaw.com is a role-based community marketplace for pre-owned goods.
Roles: `admin`, `user` (buyer), `seller` (needs admin approval: `sellerStatus = approved`).

Flow: Seller applies -> admin approves -> seller lists (pending) -> admin approves listing -> buyer pays with Stripe -> order paid+confirmed -> seller ships -> buyer marks delivered -> buyer reviews (once).

## 2. Stack

- Client: Next.js App Router, TypeScript, Tailwind, ShadCN UI, Motion, Recharts, react-hook-form + zod, sonner
- Server: Express + TypeScript (modular), MongoDB native driver, zod, jose, multer, express-rate-limit
- Auth: Better Auth (MongoDB adapter, jwt plugin) running inside Express. Users collection name: `users`
- Payments: Stripe Checkout (one-time). Images: ImgBB. AI: Google Gemini (backend only)

## 3. Non-negotiable rules

1. Update `PROGRESS.md` after EVERY task (tick items, log endpoints, env vars, decisions, bugs, commit rows).
2. Do not commit unless the user says so. Use conventional commit messages that describe the real work.
3. No secrets in code or git. Env vars only. Keep `.env.example` current. Never commit `.env`.
4. Every protected API: `authenticate` + `authorize(...)` on the server. Frontend role checks are UX only.
5. Never trust client-sent role, userId, sellerId, price, amount, status, isFeatured, views.
6. Status codes: 401 unauthenticated, 403 forbidden/banned/pending seller, 404 missing, 400/422 invalid, 409 conflict.
7. Validate all input with zod (server) and react-hook-form + zod (client).
8. Toasts for success/failure (never `alert()`). Skeleton/spinner for all async views. Friendly empty and error states.
9. Search, filter, sort and pagination run in MongoDB queries, not in the browser.
10. Stats come from MongoDB aggregation pipelines on the server.
11. Payments: amount from DB only; finalize only after server-side Stripe verification; one paid payment per order; no manual "mark paid" route.
12. AI: Gemini called only from the backend; only safe listing fields are sent; never invent listings, prices or availability.
13. Check the latest official docs for Better Auth, Stripe, Gemini and ShadCN. Do not guess APIs.

## 4. Data model (MongoDB)

Business collections: `users`, `categories`, `listings`, `orders`, `payments`, `reviews`, `notifications`, `sellerApplications`.
(The PDF says 8 but lists 7; `notifications` is the added one.) Better Auth also creates `session`, `account`, `verification`, `jwks`.

| Collection | Key fields |
|---|---|
| users | name, email, profileImage, phone, address, role, sellerStatus, businessName, businessDescription, isBanned, wishlist[], createdAt, updatedAt |
| categories | name (unique), description, image, isActive, createdAt |
| listings | title, description, images[], price, categoryId, condition, location, sellerId, status, isFeatured, views, isDeleted, createdAt, updatedAt |
| orders | buyerId, sellerId, listingId, listingTitle, listingImage, listingPrice, amount, status, paymentStatus, shippingAddress, statusHistory[], refundRequested, refundReason, createdAt, updatedAt |
| payments | orderId, transactionId (unique), amount, method, status, gatewayResponse, createdAt |
| reviews | orderId (unique), reviewerId, sellerId, listingId, rating 1-5, comment, createdAt |
| notifications | userId, type, title, message, link, isRead, createdAt |
| sellerApplications | userId, businessName, businessDescription, nidOrDocument, status, reviewedBy, reviewedAt, createdAt |

Enums:
- role: `admin | user | seller`; sellerStatus: `pending | approved | rejected`
- listing.status: `pending | approved | rejected | sold | active` (`approved` = live; counted as "active" in stats)
- condition: `new | like-new | used | refurbished`
- order.status: `pending | confirmed | shipped | delivered | cancelled | refunded`
- order.paymentStatus / payment.status: `unpaid|paid|failed|refunded` / `pending|paid|failed|refunded`

## 5. Permission matrix

| Action | Visitor | User | Pending seller | Approved seller | Admin |
|---|---|---|---|---|---|
| Browse / view listings | Y | Y | Y | Y | Y |
| Buy, wishlist, review own delivered order | N | Y | Y | Y (not own listing) | N |
| Apply to become seller | N | Y | status only | - | N |
| Create / edit / delete own listings | N | N | N | Y | N |
| Ship own sales | N | N | N | Y | N |
| Moderate listings / sellers / users / categories / refunds | N | N | N | N | Y |

## 6. Design system: "Fresh Market"

| Token | Value |
|---|---|
| Primary | `#0F766E` (hover `#115E59`, soft `#CCFBF1`) |
| Accent | `#F59E0B` (dark text on it) |
| Background / surface | `#FAFAF7` / `#FFFFFF` |
| Ink / muted / border | `#1F2937` / `#6B7280` / `#E5E7EB` |
| Success / warning / danger / info | `#16A34A` / `#D97706` / `#DC2626` / `#2563EB` |
| Font | Plus Jakarta Sans |
| Radius / shadow | cards 12px, buttons 8px, `shadow-sm`, hover lift 2px |

UI rules: listing images `aspect-[4/3] object-cover`; equal-height cards (2-line clamp); same button styles everywhere; consistent navbar logo and headings; subtle motion only; new X logo (not the Twitter bird); responsive for mobile/tablet/desktop; WCAG AA contrast.

## 7. Conventions

- Server layout: `src/modules/<name>/{routes,controller,service,validation}.ts`, `src/middleware`, `src/lib`, `src/config`, `src/scripts`.
- Client layout: `app/`, `components/{layout,shared,home,listings,dashboard,auth,ai}`, `lib/`, `hooks/`, `types/`.
- API response shape: `{ success: boolean, message: string, data?: any, errors?: any }`.
- Browser talks only to `/api/*` on the Next origin; Next rewrites to Express (no CORS issues).
- Branches/commits: small, one concern per commit. Minimum 12 server and 20 client commits.

## 8. Environment variables (names only)

Server: `PORT NODE_ENV MONGODB_URI DB_NAME BETTER_AUTH_SECRET BETTER_AUTH_URL CLIENT_URL GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET STRIPE_CURRENCY STRIPE_BDT_PER_USD IMGBB_API_KEY GEMINI_API_KEY GEMINI_MODEL ADMIN_NAME ADMIN_EMAIL ADMIN_PASSWORD`

Client: `API_URL NEXT_PUBLIC_APP_URL`

## 9. Definition of done (per task)

- [ ] Works locally and was tested (state how)
- [ ] Validation + error handling + loading/empty states done
- [ ] Role/ownership checks verified (try wrong role, wrong owner, banned, pending seller)
- [ ] `PROGRESS.md` updated
- [ ] No secrets, no stray console logs, no unused code
- [ ] Commit message suggested to the user

## 10. When unsure

Ask the user one short question or state your assumption in `PROGRESS.md` -> Decisions. Do not silently change the schema or the rules above.
