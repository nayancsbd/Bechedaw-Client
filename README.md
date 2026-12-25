# Bechedaw.com — Client

Frontend web application for **Bechedaw.com**, a role-based community marketplace for pre-owned goods built with Next.js App Router, TypeScript, Tailwind CSS v4, ShadCN UI, Motion, Recharts, Better Auth, React Hook Form, Zod, and Sonner.

- **Live Client URL:** `https://bechedaw-nayanbddm.vercel.app` 
- **Live Server API URL:** ``
- **Client Repo:** `https://github.com/nayancsbd/Bechedaw-Client`
- **Server Repo:** `https://github.com/nayancsbd/Bechedaw-Server`

---

## Key Features

- **Fresh Market Design System:** Responsive UI (`360px`, `768px`, `1280px`) with Teal (`#0F766E`), Amber (`#F59E0B`), Warm Off-White (`#FAFAF7`), and Ink (`#1F2937`), Plus Jakarta Sans typography, equal-height cards (`aspect-[4/3]`), keyboard focus rings, WCAG AA contrast, and reduced-motion-aware `Motion` animations.
- **Public Marketplace:**
  - Dynamic Home page (hero with search & trust strip, featured listings, how it works, popular categories, why choose us, customer testimonials, CTA band).
  - Backend-driven Browse Listings (`/listings`) with debounced search, category, min/max price, multi-condition checkboxes, location, sorting, URL sync, active filter chips, and pagination (Challenge 2).
  - Listing Details (`/listings/[id]`) with image gallery + thumbnails, seller trust score card, role-aware Buy Now button, optimistic wishlist heart toggle, share button, seller reviews preview, and related listings.
  - Categories (`/categories`, `/categories/[id]` reusing Browse filters), About Us (`/about`), and Contact Us (`/contact` with validated form + FAQ accordion).
- **Authentication & Route Protection (Challenge 3):**
  - Register with **I want to Buy** vs **I want to Sell** selector, live password checklist, optional ImgBB avatar upload, seller business fields & NID upload.
  - Login with email/password + optional Google button, safe `callbackUrl` redirect, banned-account detection.
  - Next.js 16 `src/proxy.ts` cookie gate on `/dashboard/*`, `/checkout/*`, `/become-seller/*`, plus server-side role guards in dashboard layouts (`admin`, `seller` with pending/rejected status screen, `user`/`seller`).
  - Custom `404`, `/unauthorized`, and `/banned` pages.
- **Stripe Checkout & Receipts:**
  - Protected `/checkout/[listingId]` loading server summary, prefilled shipping form, creating orders without sending price/amount from the client, redirecting to Stripe Checkout.
  - `/checkout/success` idempotent payment verification (`Verifying...` loader, Order ID, Transaction ID, BDT amount) and `/checkout/cancel` retry flow.
  - Printable / Save PDF receipt for paid orders via `@media print`.
- **Role-Based Dashboards (Challenge 4):**
  - **Shared Shell:** collapsible desktop sidebar, mobile `Sheet` drawer, header with title, notification bell, profile dropdown, reusable `DataTable`, `ConfirmDialog`, Recharts wrappers, and `/dashboard/notifications`.
  - **Buyer (`/dashboard/user`):** analytics overview, orders + order timeline/actions (Pay Now, Cancel, Mark Delivered, Refund Request, Leave Review, Print Receipt), reviews, wishlist, Become a Seller application, and profile.
  - **Seller (`/dashboard/seller`):** analytics overview (monthly revenue line chart, status pie chart), listings CRUD with multi-image ImgBB upload/reorder & active-order field lock notice, sales management (shipping address dialog, Mark as Shipped), purchases, payment history, and business profile.
  - **Admin (`/dashboard/admin`):** platform analytics (5 stat cards + 5 Recharts charts), users (search, role filter, details/orders dialog, Ban/Unban, Promote to Seller), sellers (applications review w/ NID preview + Approve/Reject, Suspend/Unsuspend, seller details), listings moderation (Approve/Reject/Feature/Remove), categories CRUD (with `409` delete protection), orders & Stripe refund requests, read-only transactions ledger, and review moderation.
- **Bechedaw Assistant (Challenge 1):** Floating chat widget (panel on desktop, full screen on mobile) calling `POST /api/ai/chat` with the last 10 messages, suggested prompts, typing indicator, compact listing cards linking to `/listings/[id]`, and `429`/`502` retry handling. No API key on the client.

---

## Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | Configured via server `.env` (`ADMIN_EMAIL`) | Configured via server `.env` (`ADMIN_PASSWORD`) |
| Seller (approved) | `seller1@bechedaw.demo` | `DemoSeller1` |
| Seller (approved) | `seller2@bechedaw.demo` | `DemoSeller1` |
| Seller (pending) | `pending@bechedaw.demo` | `DemoSeller1` |
| Buyer (`user`) | `buyer1@bechedaw.demo` | `DemoBuyer1` |
| Buyer (`user`) | `buyer2@bechedaw.demo` | `DemoBuyer1` |
| Buyer (`user`) | `buyer3@bechedaw.demo` | `DemoBuyer1` |

Stripe test card: `4242 4242 4242 4242` (any future expiry date, any 3-digit CVC).

---

## npm Packages Used

**Dependencies:** `@base-ui/react`, `@hookform/resolvers`, `better-auth`, `class-variance-authority`, `cn`, `date-fns`, `lucide-react`, `motion`, `next` (`16.5.3`), `next-themes`, `react` (`19.3.1`), `react-dom`, `react-hook-form`, `recharts`, `shadcn`, `sonner`, `tw-animate-css`, `zod`.

**Dev Dependencies:** `@tailwindcss/turbopack`, `@types/node`, `@types/react`, `@types/react-dom`, `babel-plugin-react-compiler`, `eslint`, `eslint-config-next`, `tailwindcss`, `typescript`.

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development (never commit `.env.local`):

| Variable | Purpose |
|---|---|
| `API_URL` | Backend Express API base URL used by Next.js `/api/:path*` rewrite proxy and server-side session checks (e.g. `http://localhost:5001` locally, live server URL on Vercel) |
| `NEXT_PUBLIC_APP_URL` | Public base URL of this client app (e.g. `http://localhost:3000` locally, live Vercel URL in production) |

> No database credentials, Stripe secrets, ImgBB keys, or Gemini API keys are stored on the client. All sensitive operations execute exclusively on the Express backend.

---

## Run Locally

```bash
npm install
cp .env.example .env.local
# Confirm API_URL points to your running Bechedaw-Server (default http://localhost:5001)
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run start
```

---

## Deploying to Vercel

1. Push `Bechedaw-Client` to GitHub and import the repository in **Vercel** (Framework Preset: **Next.js**).
2. Add Environment Variables in **Project Settings → Environment Variables**:
   - `API_URL` = your live Express server URL (no trailing slash, e.g. `https://bechedaw.nayanbddm.vercel.app`)
   - `NEXT_PUBLIC_APP_URL` = your live Vercel client URL (e.g. `https://your-client-url.vercel.app`)
3. On **`Bechedaw-Server`**, set:
   - `CLIENT_URL` = exact Vercel client URL (no trailing slash)
   - `BETTER_AUTH_URL` = exact live Express server URL
   - Register the live Stripe webhook URL: `<SERVER_URL>/api/payments/webhook`
   - If using Google OAuth, add authorized redirect URI: `<SERVER_URL>/api/auth/callback/google`
4. Redeploy after updating env vars so `next.config.ts` compiles the rewrite destination `/api/:path*` → `${API_URL}/api/:path*`.
5. Refresh private/dynamic routes (`/dashboard/user`, `/dashboard/seller`, `/dashboard/admin`, `/listings/[id]`) to verify session persistence and zero 404/CORS errors.

---

## Security Highlights

- JWTs are kept **in memory only** (`src/lib/api.ts`) and automatically refreshed once on `401`.
- Better Auth cookies are verified on protected routes via `src/proxy.ts` and server-side layout guards.
- Client forms never send `role`, `sellerStatus`, `isBanned`, `price`, or `amount` values to be trusted by the backend.
- All search, filtering, sorting, and pagination run on MongoDB via the backend API.
- Git history excludes `.env` and `.env.local`.
