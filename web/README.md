# Irma's Pizzelles — Asynd site

Standalone Next.js app for irmaspizzelles.com. The Express + Vite app at the repository root is untouched. Deploy this directory on its own.

## Vercel

1. Import the Git repository.
2. Set **Root Directory** to `web`.
3. Framework preset: Next.js. Build command `npm run build`. Output is Next's default.
4. Add the variables from `.env.example`. Use a Stripe **test** secret (`sk_test_...`). A key that starts with `sk_live_` is refused in code.
5. Point the Stripe webhook at `https://<your-domain>/api/stripe/webhook` for `checkout.session.completed` and `checkout.session.expired`.
6. Local webhook forward: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

## Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

## Environment

| Variable | Role |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap, JSON-LD |
| `STRIPE_SECRET_KEY` | Test secret only |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for the webhook route |
| `RESEND_API_KEY` | Order email. Missing key: the send is a no-op and the order still exists |
| `RESEND_FROM_EMAIL` | From address on a verified domain |
| `ADMIN_TOKEN` | Unlocks `/admin` via the `x-admin-token` header |
| `EARLY_BIRD_PERCENT` | Default 18 |
| `BATCH_CAPACITY_DOZENS` | Default 80. A six-pack is 0.5 |
| `BATCH_LABEL` | Shown on the batch |
| `PREORDER_CUTOFF` | ISO time that closes checkout |
| `LOCAL_DELIVERY_ZIPS` | Comma-separated ZIP prefixes |
| `ORDER_STORE` | Set to `memory` to skip the local JSON file |
| `DATABASE_URL` | Not read by the store yet. See below |

Sales tax is hard-coded to `$0`. There is a TODO in `lib/server/commerce.ts` until a Florida CPA confirms the bakery-good exemption.

## Order store

Orders and contact notes are kept in memory. Off Vercel they are also written to `web/.data/orders.json`, which is gitignored, so a design-review restart does not forget them. On Vercel the filesystem is not durable. A serverless instance will forget orders when it goes cold.

Before a stranger's card is charged, move the `Order` type in `lib/server/orders.ts` into a database. Two equivalent options:

**Vercel Postgres**

```sql
create table if not exists irmas_orders (
  id text primary key,
  order_number text unique not null,
  status text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists irmas_customers (
  id text primary key,
  email text unique not null,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
```

Store the whole order object in `payload`. Keep `status` as a column so the batch-capacity query does not have to unpack JSON. Cancelled and refunded rows must drop out of the dozen count. The same rule is in `dozenUnitsReserved()`.

**Supabase**

Same two tables. Use the service-role key only on the server, never `NEXT_PUBLIC_`. Row level security should deny the anon key. The app does not ship a Supabase client on purpose.

`DATABASE_URL` in `.env.example` is the hook for that work. It is intentionally unused so a half-configured database cannot pretend to be the book of record.

## Commerce rules carried over

- Flavors: anise, vanilla. Packs: 6 (4.2 oz placeholder) and 12 (8.4 oz placeholder).
- Early-bird price computed on the server from list price.
- Florida address required for delivery and shipping. Local delivery also needs a ZIP prefix in the Tampa list. Pickup skips the street.
- Cottage sentence, at 10.5pt, on product pages, checkout, confirmation, the footer, and the email.
- Allergen line: Contains: Wheat, Egg, Milk.
- No calorie numbers. No front-panel organic claim.
- Marketing opt-in is a checkbox, unchecked by default.
- The $250,000 cottage-food cap is not enforced here. Someone has to add the year up.

Test card, once Stripe test mode is set: `4242 4242 4242 4242`, any future expiry, any CVC, any Florida address.

## Photography

Files in `public/images` are generated placeholders. Each one is labeled in the interface. Replace them with photographs of the real iron and the real cylinders before launch.
