import "server-only";

import { timingSafeEqual } from "node:crypto";
import Stripe from "stripe";
import {
  ALLERGEN_STATEMENT,
  COTTAGE_FOOD_DISCLOSURE,
  DEFAULT_BATCH_CAPACITY_DOZENS,
  DEFAULT_BATCH_LABEL,
  DEFAULT_EARLY_BIRD_PERCENT,
  DEFAULT_LOCAL_DELIVERY_ZIPS,
  FLAVORS,
  LOCAL_DELIVERY_CENTS,
  PACKS,
  PICKUP_NOTE,
  SHIPPING_CENTS,
  SHIPPING_NOTE,
  WEIGHT_PLACEHOLDER_NOTE,
  earlyBirdPriceCents,
  flavorById,
  isFloridaZip,
  packById,
  type Flavor,
  type Pack,
} from "@/lib/catalog";
import { commerceCheckoutSchema, surveySchema } from "@/lib/checkout";
import { isEmailConfigured, sendOrderConfirmation } from "@/lib/server/mail";
import {
  getOrderById,
  listOrders,
  newId,
  newOrderNumber,
  saveOrder,
  updateOrder,
  upsertCustomer,
  type Order,
} from "@/lib/server/orders";

const PAYMENTS_NOT_CONFIGURED =
  "Payments are not configured. Set STRIPE_SECRET_KEY to a Stripe test key (sk_test_...) to take payment. You can still record a reservation; the customer is not charged.";

export function earlyBirdPercent(): number {
  const raw = Number(process.env.EARLY_BIRD_PERCENT ?? DEFAULT_EARLY_BIRD_PERCENT);
  if (!Number.isFinite(raw) || raw < 0 || raw > 40) return DEFAULT_EARLY_BIRD_PERCENT;
  return raw;
}

export function batchCapacity(): number {
  const raw = Number(process.env.BATCH_CAPACITY_DOZENS ?? DEFAULT_BATCH_CAPACITY_DOZENS);
  if (!Number.isFinite(raw) || raw <= 0) return DEFAULT_BATCH_CAPACITY_DOZENS;
  return raw;
}

export function batchLabel(): string {
  return process.env.BATCH_LABEL?.trim() || DEFAULT_BATCH_LABEL;
}

export function preorderWindow(): { open: boolean; cutoff: string | null } {
  const raw = process.env.PREORDER_CUTOFF?.trim();
  if (!raw) return { open: true, cutoff: null };
  const cutoff = new Date(raw);
  if (Number.isNaN(cutoff.getTime())) return { open: true, cutoff: null };
  return { open: Date.now() <= cutoff.getTime(), cutoff: cutoff.toISOString() };
}

export function deliveryPrefixes(): string[] {
  const raw = process.env.LOCAL_DELIVERY_ZIPS?.trim();
  if (!raw) return DEFAULT_LOCAL_DELIVERY_ZIPS;
  const prefixes = raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return prefixes.length > 0 ? prefixes : DEFAULT_LOCAL_DELIVERY_ZIPS;
}

export function stripeReadiness(): { configured: boolean; message: string } {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return { configured: false, message: PAYMENTS_NOT_CONFIGURED };
  if (key.startsWith("sk_live_")) {
    return {
      configured: false,
      message:
        "A live Stripe secret key was refused. This server accepts test keys only (sk_test_...).",
    };
  }
  if (!key.startsWith("sk_test_")) {
    return {
      configured: false,
      message: "Payments are not configured for this server. Only Stripe test keys (sk_test_...) are accepted.",
    };
  }
  return { configured: true, message: "Stripe test mode is configured." };
}

function getStripe(): Stripe | null {
  if (!stripeReadiness().configured) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY as string);
}

function tokensEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function isAdminRequest(request: Request): boolean {
  const token = process.env.ADMIN_TOKEN?.trim();
  if (!token) return false;
  const header = request.headers.get("x-admin-token") || "";
  const bearer = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return tokensEqual(header, token) || tokensEqual(bearer, token);
}

export function dozenUnitsReserved(): number {
  let units = 0;
  for (const order of listOrders()) {
    if (order.status === "cancelled" || order.status === "refunded") continue;
    if (!order.isPreorder) continue;
    for (const item of order.items) {
      const pack = packById(item.packSize);
      if (!pack) continue;
      units += pack.dozenUnits * item.quantity;
    }
  }
  return units;
}

export function catalogPayload() {
  const percent = earlyBirdPercent();
  const reserved = dozenUnitsReserved();
  const capacity = batchCapacity();
  const window = preorderWindow();
  const stripe = stripeReadiness();
  return {
    flavors: FLAVORS.map((flavor) => ({
      id: flavor.id,
      name: flavor.name,
      epithet: flavor.epithet,
      description: flavor.description,
      tasting: flavor.tasting,
      ingredients: flavor.ingredients,
      image: flavor.image,
    })),
    packs: PACKS.map((pack) => ({
      id: pack.id,
      cookies: pack.cookies,
      name: pack.name,
      netWeight: pack.netWeight,
      listPriceCents: pack.listPriceCents,
      earlyBirdPriceCents: earlyBirdPriceCents(pack.listPriceCents, percent),
      dozenUnits: pack.dozenUnits,
    })),
    earlyBirdPercent: percent,
    stripeConfigured: stripe.configured,
    paymentsMessage: stripe.message,
    emailConfigured: isEmailConfigured(),
    orderStore: process.env.DATABASE_URL ? "postgres-configured-but-unused" : process.env.VERCEL ? "memory" : "memory+file",
    batchLabel: batchLabel(),
    batchCapacityDozens: capacity,
    dozenUnitsReserved: reserved,
    dozenUnitsRemaining: Math.max(0, capacity - reserved),
    preorderOpen: window.open,
    preorderCutoff: window.cutoff,
    cottageDisclosure: COTTAGE_FOOD_DISCLOSURE,
    allergenStatement: ALLERGEN_STATEMENT,
    weightNote: WEIGHT_PLACEHOLDER_NOTE,
    fulfillment: {
      pickup: { cents: 0, note: PICKUP_NOTE },
      local_delivery: {
        cents: LOCAL_DELIVERY_CENTS,
        zipPrefixes: deliveryPrefixes(),
        note: "Local delivery inside the Tampa Bay ZIP prefixes below. Florida only.",
      },
      in_state_shipping: {
        cents: SHIPPING_CENTS,
        note: SHIPPING_NOTE,
      },
    },
    tax: {
      collectedCents: 0,
      // TODO: confirm the bakery-good exemption with a Florida CPA before charging cards.
      note: "Sales tax is set to $0 pending a CPA. Packaged bakery goods sold for consumption off the premises are generally exempt under Florida Statute 212.08(1). This is not a determination.",
    },
  };
}

export function placeOrder(input: unknown, origin: string) {
  return placeOrderInner(input, origin);
}

async function placeOrderInner(input: unknown, origin: string) {
  const parsed = commerceCheckoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: parsed.error.issues[0]?.message || "Check the form and try again." };
  }
  const body = parsed.data;
  const window = preorderWindow();
  if (!window.open) {
    return {
      ok: false as const,
      status: 400,
      error: `This batch is closed${window.cutoff ? ` (cutoff ${window.cutoff})` : ""}. Join the list and we will write when the next iron heats up.`,
    };
  }

  if (body.fulfillment === "local_delivery") {
    const zip = body.address?.zipCode || "";
    const prefix = zip.replace(/\D/g, "").slice(0, 3);
    if (!deliveryPrefixes().some((allowed) => prefix.startsWith(allowed) || allowed.startsWith(prefix))) {
      return {
        ok: false as const,
        status: 400,
        error: `Local delivery currently covers ZIP prefixes ${deliveryPrefixes().join(", ")}. Choose in-state shipping or pickup, or write to us if you are nearby.`,
      };
    }
  }

  if (body.fulfillment === "in_state_shipping" && body.address?.zipCode && !isFloridaZip(body.address.zipCode)) {
    return {
      ok: false as const,
      status: 400,
      error: "Shipping is limited to Florida ZIP codes (32000–34999) while Irma's operates under the cottage food law.",
    };
  }

  const percent = earlyBirdPercent();
  const priced: Array<{ flavor: Flavor; pack: Pack; quantity: number; unitCents: number; lineCents: number }> = [];
  for (const item of body.items) {
    const flavor = flavorById(item.flavor);
    const pack = packById(item.packSize);
    if (!flavor || !pack) return { ok: false as const, status: 400, error: "Unknown flavor or pack size." };
    const unitCents = earlyBirdPriceCents(pack.listPriceCents, percent);
    priced.push({ flavor, pack, quantity: item.quantity, unitCents, lineCents: unitCents * item.quantity });
  }

  const addedUnits = priced.reduce((sum, line) => sum + line.pack.dozenUnits * line.quantity, 0);
  const reserved = dozenUnitsReserved();
  const capacity = batchCapacity();
  if (reserved + addedUnits > capacity + 1e-9) {
    return {
      ok: false as const,
      status: 409,
      error: `This batch has ${Math.max(0, capacity - reserved).toFixed(1)} dozen left, and this order needs ${addedUnits.toFixed(1)}. Reduce the quantity or wait for the next batch.`,
    };
  }

  const subtotalCents = priced.reduce((sum, line) => sum + line.pack.listPriceCents * line.quantity, 0);
  const discountedCents = priced.reduce((sum, line) => sum + line.lineCents, 0);
  const discountCents = subtotalCents - discountedCents;
  const shippingCents =
    body.fulfillment === "local_delivery"
      ? LOCAL_DELIVERY_CENTS
      : body.fulfillment === "in_state_shipping"
        ? SHIPPING_CENTS
        : 0;
  const taxCents = 0; // TODO: CPA confirmation before any non-zero rate.
  const totalCents = discountedCents + shippingCents + taxCents;
  const stripe = stripeReadiness();

  upsertCustomer({
    email: body.email,
    firstName: body.firstName,
    lastName: body.lastName,
    phone: body.phone,
    preferredFlavor: priced[0]?.flavor.id,
    preferredPackSize: priced[0]?.pack.id,
    wouldReorderMonthly: body.wouldReorderMonthly,
    thirdFlavorIdea: body.thirdFlavorIdea,
    marketingOptIn: body.marketingOptIn ?? false,
  });

  const order = saveOrder({
    id: newId("ord"),
    orderNumber: newOrderNumber(),
    email: body.email.toLowerCase(),
    firstName: body.firstName,
    lastName: body.lastName,
    phone: body.phone,
    status: "pending",
    paymentState: stripe.configured ? "awaiting_stripe" : "not_configured",
    items: priced.map((line) => ({
      flavor: line.flavor.id,
      packSize: line.pack.id,
      quantity: line.quantity,
      name: `Irma's ${line.flavor.name} Pizzelle — ${line.pack.name}`,
      unitCents: line.unitCents,
      lineCents: line.lineCents,
    })),
    subtotalCents,
    discountCents,
    shippingCents,
    taxCents,
    totalCents,
    fulfillment: body.fulfillment,
    address: body.address,
    marketingOptIn: body.marketingOptIn ?? false,
    wouldReorderMonthly: Boolean(body.wouldReorderMonthly),
    thirdFlavorIdea: body.thirdFlavorIdea,
    customerNotes: body.customerNotes,
    batchLabel: batchLabel(),
    earlyBirdPercent: percent,
    promoCode: "EARLYBIRD",
    isPreorder: true,
    createdAt: new Date().toISOString(),
  });

  if (!stripe.configured) {
    const email = await sendOrderConfirmation(order, "reserved");
    return {
      ok: true as const,
      status: 201,
      order,
      checkoutUrl: null,
      paymentsConfigured: false,
      message: stripe.message,
      email,
    };
  }

  const client = getStripe();
  if (!client) {
    return {
      ok: true as const,
      status: 201,
      order,
      checkoutUrl: null,
      paymentsConfigured: false,
      message: stripe.message,
      email: { sent: false, reason: "email skipped" },
    };
  }

  const session = await client.checkout.sessions.create({
    mode: "payment",
    customer_email: body.email,
    client_reference_id: order.id,
    success_url: `${origin}/order/${order.orderNumber}?paid=1`,
    cancel_url: `${origin}/checkout?canceled=1`,
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
    line_items: [
      ...priced.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "usd",
          unit_amount: line.unitCents,
          product_data: {
            name: `Irma's ${line.flavor.name} Pizzelle — ${line.pack.name}`,
            description: `${line.pack.cookies} five-inch wafers. ${line.pack.netWeight}. Early-bird pre-order. ${ALLERGEN_STATEMENT}`,
          },
        },
      })),
      ...(shippingCents > 0
        ? [
            {
              quantity: 1,
              price_data: {
                currency: "usd",
                unit_amount: shippingCents,
                product_data: {
                  name: body.fulfillment === "local_delivery" ? "Tampa Bay local delivery" : "Florida shipping",
                  description: "Cottage-food fulfillment inside Florida.",
                },
              },
            },
          ]
        : []),
    ],
  });

  updateOrder(order.id, { stripeSessionId: session.id });

  return {
    ok: true as const,
    status: 201,
    order,
    checkoutUrl: session.url,
    paymentsConfigured: true,
    message: "Redirecting to Stripe Checkout in test mode.",
    email: { sent: false, reason: "sent after payment" },
  };
}

export async function handleStripeEvent(payload: string, signature: string) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !secret) {
    return {
      status: 501,
      body: {
        error: "Payments not configured",
        message: "Stripe webhook is not configured. Set STRIPE_SECRET_KEY (sk_test_...) and STRIPE_WEBHOOK_SECRET.",
      },
    };
  }
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (error) {
    console.error("Stripe webhook signature failed", error);
    return { status: 400, body: { error: "Invalid Stripe signature." } };
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId || session.client_reference_id || undefined;
    if (orderId && session.payment_status === "paid") {
      const paymentIntent =
        typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
      const updated = updateOrder(orderId, {
        status: "paid",
        paymentState: "paid",
        paidAt: new Date().toISOString(),
        stripeSessionId: session.id,
        stripePaymentIntentId: paymentIntent,
      });
      if (updated) await sendOrderConfirmation(updated, "paid");
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId || session.client_reference_id || undefined;
    if (orderId) {
      const existing = getOrderById(orderId);
      if (existing && existing.status === "pending") {
        updateOrder(orderId, { status: "cancelled", paymentState: "expired" });
      }
    }
  }

  return { status: 200, body: { received: true } };
}

export function saveSurvey(body: unknown) {
  const parsed = surveySchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: parsed.error.issues[0]?.message || "Check the form and try again." };
  }
  const data = parsed.data;
  const customer = upsertCustomer({
    email: data.email,
    firstName: data.firstName,
    preferredFlavor: data.preferredFlavor,
    preferredPackSize: data.preferredPackSize,
    wouldReorderMonthly: data.wouldReorderMonthly,
    thirdFlavorIdea: data.thirdFlavorIdea,
    marketingOptIn: data.marketingOptIn ?? false,
    message: data.message,
  });
  return { ok: true as const, status: 201, customerId: customer.id };
}

export function publicOrder(order: Order) {
  const [local, domain] = order.email.split("@");
  const masked = `${local.slice(0, 1)}•••@${domain ?? ""}`;
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    paymentState: order.paymentState,
    items: order.items.map((item) => ({
      name: item.name,
      flavor: item.flavor,
      packSize: item.packSize,
      quantity: item.quantity,
      lineCents: item.lineCents,
    })),
    subtotalCents: order.subtotalCents,
    discountCents: order.discountCents,
    shippingCents: order.shippingCents,
    taxCents: order.taxCents,
    totalCents: order.totalCents,
    fulfillment: order.fulfillment,
    city: order.address?.city || null,
    state: order.address?.state || (order.fulfillment === "pickup" ? "FL" : null),
    batchLabel: order.batchLabel,
    earlyBirdPercent: order.earlyBirdPercent,
    createdAt: order.createdAt,
    paidAt: order.paidAt || null,
    emailMasked: masked,
    cottageDisclosure: COTTAGE_FOOD_DISCLOSURE,
    allergenStatement: ALLERGEN_STATEMENT,
  };
}
