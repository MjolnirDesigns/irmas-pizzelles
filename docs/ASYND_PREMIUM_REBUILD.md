# Asynd premium rebuild

The public site Christopher asked for lives in `web/`. It is a Next.js App Router application meant to deploy on Vercel with Root Directory set to `web`. The Express + Vite app at the repository root, and the `business-plan/` folder, were not modified.

This document is the design system, the component inventory, what was ported, and what is still true before a card should be charged.

## Why this is a separate app

The previous redesign (`cursor/asynd-variants-commerce-3fcc`, PR #1) kept the Replit-origin Express + Vite stack and hung three visual variants off it. That was the rejection. This build is the MDS stack used by [MjolnirUI](https://github.com/MjolnirDesignStudios/MjolnirUI): Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn new-york primitives (Radix, CVA, lucide), Motion, GSAP + ScrollTrigger, Lenis, React Three Fiber, Stripe route handlers, Resend, and Vercel Analytics.

MjolnirUI was readable. Patterns adapted from it, recolored for this brand:

- `MjolnirButton` — CVA variants, Motion spring press, a pointer-following sheen. The lightning, cyan, and electric gold were not brought over. The result is `components/motion/magnetic-button.tsx`.
- `TextReveal` — split by word, masked, revealed on scroll. The result is `components/motion/split-text.tsx`.
- App Router layout, `metadataBase`, `opengraph-image`, sitemap and robots, and a Stripe webhook that reads the raw body.
- shadcn `components.json` (new-york, lucide, CSS variables) and the small set of primitives this site actually uses.

The marketing repository [Mjolnir-Design-Studios](https://github.com/MjolnirDesignStudios/Mjolnir-Design-Studios) confirmed the same family: App Router, Stripe, Resend, Radix, GSAP, Lenis, R3F. Its Norse palette was not copied.

## Brand

Irma's is not an MDS-colored site. The tokens are a warm Italian bakery, not cyan, not lightning gold, not runes.

| Token | Value | Use |
|---|---|---|
| Cream | `#f3eee6` | Page ground |
| Cream deep | `#e6dccb` | Bands, chips |
| Powdered sugar | `#fbf8f3` | Cards, inputs |
| Espresso | `#1b1410` | Type, the iron section, footer contrast |
| Espresso soft | `#2a211c` | Raised dark panels |
| Gold leaf | `#9a7540` / `#c4a36a` | Eyebrows, rings, focus, a restrained accent |
| Ink muted | `#6e5f53` | Secondary copy |

Display type is Cormorant Garamond. UI type is Outfit. Both are loaded with `next/font` and exposed as `--font-cormorant` and `--font-outfit`. A paper-grain SVG sits over the page at low opacity and does not catch clicks. Sections alternate cream and espresso. Whitespace is the luxury. The gold is a hairline, not a fill.

The cottage sentence is a class, `.cottage-disclosure`, set at **10.5pt** so it cannot be shrunk by a parent `text-sm`. It appears in the footer, on the shop, on each product page, at checkout, on the confirmation, and in the Resend email.

## Routes

| Path | Page |
|---|---|
| `/` | Home: hero, scroll iron, flavors, marquee, process, ingredients |
| `/shop` | Two cylinders |
| `/p/anise`, `/p/vanilla` | Product detail |
| `/story` | Irma, Calabria, the crossing, Tampa Bay |
| `/reserve` | Batch meter and the flavor selector |
| `/faq` | Cottage, shipping, allergens, tax, wholesale |
| `/contact` | Note to the kitchen |
| `/checkout` | Stripe or an uncharged reservation |
| `/order/[id]` | Confirmation. `id` is the order number, `IP-…` |
| `/admin` | Token-protected order desk |
| `/privacy`, `/terms`, `/shipping` | Draft policies |
| `/api/commerce/config` | Prices, capacity, copy |
| `/api/commerce/checkout` | Create the order, optionally a Stripe session |
| `/api/commerce/survey` | Contact / marketing opt-in |
| `/api/stripe/webhook` | Paid and expired sessions |
| `/api/orders/[id]` | Public confirmation payload |
| `/api/admin/orders` | Desk list and patch |

`sitemap.xml` and `robots.txt` are generated. `/admin` and `/order/` are disallowed. JSON-LD is `Bakery` on the home page and `Product` with pre-order offers on each flavor. Open Graph art is generated, not a photograph, so it does not pretend to be the product.

## Component inventory

**Primitives** (`components/ui`, shadcn new-york): button, input, label, checkbox, accordion, skeleton.

**Motion and chrome**

- `MagneticButton` — magnetic pull, liquid sheen, spring press. Disabled under reduced motion.
- `SplitText`, `MaskReveal` — headline reveals.
- `ParallaxStack` — three framed placeholders moving at different rates.
- `TiltCard` — pointer tilt on shop cards.
- `PressMarquee` — kitchen notes, paused on hover, stopped under reduced motion.
- `CursorFollower` — a gold ring, fine pointers only, never on touch, never under reduced motion.
- `SmoothScroll` — Lenis, synced to GSAP's ticker and ScrollTrigger.
- `template.tsx` — page fade. Reduced motion skips it.
- Cart drawer — Radix dialog, spring slide, line edits.
- Nav — glass bar after the first scroll, full-screen menu under `md`.
- Footer — disclosure, allergen, policy links, a quiet MDS credit with no MDS colors.

**Commerce**

- Cart context, localStorage key `irmas-asynd-cart-v1`.
- `FlavorSelector` — spring-morphing cylinder, six versus dozen, anise versus vanilla.
- `ProcessStory` — batter, iron, cooling, packing. Horizontal pin on a wide screen that allows motion. A vertical stack otherwise, including with JavaScript off.
- `IngredientPanel` — animated flavor swap. No calories.
- Checkout form, order desk, clear-cart on confirmation.

**The iron** (`components/experience`)

Ported from `PizzelleScene.tsx` on `cursor/asynd-variants-commerce-3fcc` and rebuilt in React Three Fiber:

- ScrollTrigger scrub on a tall section drives one progress value.
- The top plate of the iron descends and lifts.
- A canvas texture (rings, spokes, petals, a center) fades onto each wafer. That is the pattern reveal.
- Wafers fall, in order, into a clear cylinder with gold-leaf rings.
- Full quality adds sugar-dust points, contact shadows, ACES tone mapping, and a postprocessing vignette plus film noise.
- Narrow screens and machines with four cores or fewer get the same choreography with less geometry and no composer.
- `prefers-reduced-motion` and Save-Data get a poster photograph and a button that opts into the lighter scene.
- An error boundary drops back to the poster if WebGL throws.

The scene is loaded with `next/dynamic` and `ssr: false`.

## Commerce behavior

Copied from `docs/COMMERCE_READINESS.md` and `server/commerce.ts` on the rejected branch, then rewritten as route handlers:

- List prices $6 / $10, early bird 18% → $4.92 / $8.20, computed on the server.
- Batch capacity in dozen-equivalents. Pending and paid pre-orders hold capacity. Cancelled and refunded release it. Expired Stripe sessions cancel a still-pending order.
- Pickup, Tampa ZIP-prefix delivery ($5), Florida-only shipping ($8). Non-Florida addresses are rejected.
- Stripe Checkout only with `sk_test_`. `sk_live_` returns a refusal and does not construct a client.
- No Stripe key: the order is saved with `paymentState: not_configured` and the customer is told they were not charged. Resend sends the cottage sentence and the allergen line, or logs a no-op.
- Marketing opt-in is explicit and defaults to false. The rejected branch recorded opt-in on submit. This one does not.
- Sales tax is `$0`, with a TODO, pending a CPA. Calorie numbers are not rendered. Ingredient names are the plain ones. "Organic" does not appear on a front surface.

## What is still open before launch

These are the same owner decisions as the commerce checklist, plus the things this rebuild did not pretend to finish.

- Legal name and the street address, on the label and in the footer together. The site still says Tampa Bay and does not invent a street.
- Weigh ten wafers per flavor. Replace 4.2 oz and 8.4 oz.
- Copy baking-powder and extract sub-ingredients off the packages in the kitchen.
- A third flavor, or a decision to launch with two.
- Whether $4.92 and $8.20 should be rounded, and the real early-bird percent.
- Batch size, cutoff, pickup window, and the real delivery radius.
- A drop test of the mailer before parcel stays on the menu.
- The cottage sentence on the printed label at 10 pt or larger, high contrast. The website line is not the label.
- A lab panel if calorie numbers are ever going to be public. They are absent here on purpose.
- A CPA or Department of Revenue answer on sales tax, including whether to register and file a zero return.
- Terms, privacy, and the shipping page are drafts. A Florida lawyer should read them before a live charge.
- Durable orders. Wire `DATABASE_URL` to Vercel Postgres or Supabase using the SQL in `web/README.md`. The in-memory store will forget orders on a cold Vercel instance.
- Remove the test-key refusal only when live mode is a deliberate change, not a Friday edit.
- Replace every image marked "Placeholder — replace with photography."
- Authenticate the Resend domain. Confirm one six, one dozen, pickup, Tampa delivery, a Florida ship, and a non-Florida address that must fail.
- The cottage-food gross cap of $250,000 is not enforced by the desk.
- UTM capture is not built. The order row is still the useful tally: flavor, six versus twelve, monthly reorder, third-flavor note, fulfillment.

## Photography

`web/public/images` holds generated stills: a single anise wafer, a vanilla stack, a cylinder, and an iron. They are marked in the UI. They are not the product.
