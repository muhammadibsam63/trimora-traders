# TRIMORA TRADERS
**Live:** https://trimora-traders.vercel.app  |  **Repo:** https://github.com/muhammadibsam63/trimora-traders

An editorial storefront for a small luxury homeware house: obsidian and
champagne-gold custom CSS, Playfair/Cormorant display type over DM Sans and
Manrope, and two interchangeable backends behind one API contract.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript, React Router 8, Framer Motion (`motion`) |
| Styling | Tailwind CSS v4 plus the hand-written token layer in `src/styles.css` |
| Icons | Font Awesome (brand marks), Lucide (interface) |
| API — local | Node + Express 5 + Mongoose on MongoDB Atlas (`server/`) |
| API — deployed | Hono on Cloudflare Workers with D1 + R2 (`src/worker/`) |
| Auth | bcrypt password hashes, HTTP-only signed session cookies |
| Hosting | Freebuff Sites (`deploy.json`, `sites.json`) |

The frontend talks to `/api`. During local development it is pointed at the
Express/Mongo service with `VITE_API_BASE`; a production build omits that
variable and therefore uses the same-origin Worker API. **Both backends
implement the same routes and response shapes** — the browser code does not
branch.

### MongoDB database

The Atlas URI points at a cluster that also hosts an unrelated
`freelancerhub` database (users, projects, contracts…). Trimora must never
write into those collections, so the Express service connects with an
explicit `dbName` (`MONGODB_DB`, default `trimora`). The URI path is only a
fallback and is overridden. Collections created by Trimora are `users`,
`admins`, `categories`, `products`, `reviews`, `orders`, `orderitems`,
`coupons`, `addresses`, `wishlists`, `newsletters`, `activities`,
`settings`.

## Run locally

```sh
bun install
bun run dev:api    # Express + MongoDB on http://127.0.0.1:4100
bun run dev        # Vite on http://127.0.0.1:5173  (second terminal)
```

`.env` holds the Mongo URI, session secret and seeded admin credentials;
`.env.development.local` holds `VITE_API_BASE=http://127.0.0.1:4100`. Both are
git-ignored. Without `VITE_API_BASE` the app uses the Worker/D1 API instead.

Checks:

```sh
bun run typecheck         # frontend
bun run typecheck:server  # Express service
bun run test              # Worker API tests
bun run build             # dist/client + dist/store/index.js (Worker build)
```

On first boot the Express service creates indexes, seeds 5 categories and 11
products (only when the collections are empty) and creates the administrator
from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

- Admin: `muhammadibsam63@gmail.com` / `ibsam6447` at `/admin`
- Customers register at `/signup`

## Routes

Public: `/`, `/shop` (`?category=`, `?q=`, `?price=`, `?sort=`, `?stock=1`),
`/new-arrivals`, `/best-sellers`, `/offers`, `/search`, `/collections`,
`/collections/:slug`, `/product/:slug`, `/cart`, `/wishlist`, `/checkout`,
`/order/:reference`, `/track-order`, `/about`, `/contact`, `/login`,
`/signup`, `/forgot-password`, `/reset-password`, `/verify-email`,
`/account` and its sections (`orders`, `addresses`, `profile`, `security`,
`notifications`, `returns`, `reviews`, `invoices`, `wishlist`),
`/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`.

Policy pages read a published CMS page (`shipping`, `returns`, `privacy`,
`terms`) and fall back to the written policy text when the administrator has
not published one. `/new-arrivals`, `/best-sellers` and `/offers` reuse the
shop grid with server-side filters; `/offers` only lists a product when
`compare_at` is genuinely above its price.

Admin: `/admin` or `/admin/login` (login), `/admin/dashboard`,
`/admin/products`, `/admin/orders`, `/admin/customers`, `/admin/inventory`,
`/admin/coupons`, `/admin/newsletter`, `/admin/activity`. Admin routes render
their own shell, without the storefront header or footer.

## API

Identical in both backends. Prices, stock, coupons and totals are recomputed
server-side; `/api/*` request bodies are capped at 16 KB.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | Liveness + database name |
| GET | `/api/categories` | Visible categories |
| GET | `/api/products` | `category`, `q`, `sort` (`newest`/`price-asc`/`price-desc`/`name`), `page`, `limit` (max 48) |
| GET | `/api/products/:slug` | Product, approved reviews, related |
| POST | `/api/auth/signup` · `login` · `logout` | Customer session cookie |
| GET | `/api/auth/me` | Current customer |
| POST | `/api/auth/forgot-password` | Records a reset request |
| POST | `/api/admin/login` · `logout` | Admin session cookie |
| GET | `/api/admin/me` · `dashboard` | Real KPIs, recent orders, top sellers |
| GET/POST/PUT/DELETE | `/api/admin/products` | Product CRUD, slug uniqueness enforced |
| GET/POST/PUT/DELETE | `/api/admin/categories` | Category CRUD |
| GET/PATCH | `/api/admin/orders`, `/api/admin/orders/:id` | Status, payment, notes |
| GET | `/api/admin/customers` · `inventory` · `coupons` · `newsletter` · `activity` · `reviews` | Admin modules |
| PATCH | `/api/admin/inventory/:id` · `reviews/:id` | Stock, review moderation |
| GET/PUT | `/api/admin/settings` | Key/value store settings |
| POST | `/api/coupons/validate` | Server-side coupon check |
| GET/POST | `/api/reviews/:productId`, `/api/reviews` | Approved reviews only |
| GET/POST | `/api/account/addresses` | Own addresses |
| GET | `/api/account/orders`, `/api/account/orders/:id` | Own orders only |
| GET/POST/DELETE | `/api/account/wishlist` | Per-customer wishlist |
| PUT/POST | `/api/account/profile`, `/api/account/password` | Account settings |
| POST | `/api/orders` | Validates items, stock and coupon; rolls back on oversell |
| GET | `/api/orders/:reference` | Order lookup |
| POST | `/api/newsletter`, `/api/newsletter/unsubscribe` | Subscribers |

Orders support Cash on Delivery end to end. JazzCash, Easypaisa and card
gateways require merchant credentials and are not faked.

## Design system

`src/styles.css` holds all visual tokens and utilities: obsidian surfaces
`#050505 → #1D1D1D`, champagne gold `#C9A15A` with antique gold `#A87536`,
ivory text `#F4F0E8` on muted grey `#99938A`, borders
`rgba(255,255,255,0.06 / 0.12)`; fluid type utilities
(`display-xl`…`caption`); surfaces (`surface-matte`, `surface-glass`,
`image-frame`, `grain`); buttons (`btn-primary`, `btn-ghost`,
`btn-editorial`). Icons come from one family only: Font Awesome 7 free solid,
loaded in `styles.css`. `vite.config.ts` aliases `lucide-react` to
`src/app/components/fontawesome-icons.tsx`, so existing icon imports render
Font Awesome glyphs; add new names there. Motion respects
`prefers-reduced-motion`; no custom cursor and no hover-only navigation.

## Deploy

```sh
bun run build
# then deploy with the sites_deploy tool using deploy.json
```

`wrangler.jsonc` binds `DB` (D1) and `FILES` (R2). Secrets belong in
Sites → Secrets. The Express/Mongo service is a separate Node host — it
cannot run inside a Worker; point it at any Node host and set `MONGODB_URI`
there if you want MongoDB in production.

---

## Payments, couriers and PKR (current implementation)

All money is stored and calculated as whole Pakistani Rupees on the server
(`server/money.ts`); the browser only formats it (`src/app/lib/money.ts`).
Checkout re-prices every line from MongoDB, applies the configured shipping,
COD fee, tax and coupon, and never trusts a browser total.

### Payment methods

| Method | Behaviour |
| --- | --- |
| Cash on delivery | Fully working. City blocking, order cap and optional handling fee are configured in Admin → Settings. COD is tracked separately and only becomes paid revenue when settlement is recorded. |
| Bank transfer | Fully working. The customer receives the configured account details and submits the bank reference; an administrator verifies it against the bank statement before the order is marked paid. |
| JazzCash | Real HMAC-SHA256 secure-hash initiation and callback verification are implemented in `server/integrations/payments.ts`. Stays disabled until merchant credentials are present. |
| Easypaisa | Real request hashing and callback verification implemented. Stays disabled until merchant credentials are present. |
| Card | Hosted-checkout redirect + signed webhook verification. Stays disabled until a gateway merchant account is configured. |

Callbacks are received at `/api/webhooks/payments/:provider`, verified against
the provider signature, and deduplicated by a unique event key so replays
cannot credit an order twice.

### Couriers

`server/integrations/couriers.ts` registers Leopards, TCS, PostEx, M&P, Trax,
BlueEX and a manual fallback. Each has an official tracking URL builder used
the moment a consignment number is stored.

API booking is only attempted when both `COURIER_<ID>_API_URL` and
`COURIER_<ID>_API_KEY` are configured and verified by the operator; otherwise
the administrator books on the courier portal and pastes the consignment
number. Manual events are labelled `admin`; webhook events are labelled
`courier`. Delivery estimates always show their source, and no estimate is
promised as a guaranteed date.

Courier webhooks: `POST /api/webhooks/courier/:courier` with an
`x-courier-signature` HMAC header and `COURIER_<ID>_WEBHOOK_SECRET` set.

### Seeded catalogue pricing

The original catalogue was authored in USD. `server/seed.ts` replaces those
prices once with explicit per-product PKR list prices and marks every product
`price_approved: false`. Checkout refuses an unapproved price; the dashboard
shows a one-click approval action for the administrator. This is deliberate:
no price becomes a real selling price without an administrator confirming it.

### Useful commands

```bash
bun run dev:api        # Express + MongoDB on 127.0.0.1:4100
bun run dev            # Vite storefront on 127.0.0.1:5173
bun run typecheck      # React app
bun run typecheck:server
bun run build
bun scripts/qa-flow.mjs      # end-to-end API checks (creates and cancels a test order)
bun scripts/cleanup-qa.mjs   # removes QA test orders and restores stock
```
