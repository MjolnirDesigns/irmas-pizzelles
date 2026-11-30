import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCart } from "@/components/commerce/clear-cart";
import { AllergenLine, CottageDisclosure } from "@/components/site/disclosure";
import { publicOrder } from "@/lib/server/commerce";
import { getOrderByNumber } from "@/lib/server/orders";
import { formatCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order",
  robots: { index: false, follow: false },
};

const FULFILLMENT: Record<string, string> = {
  pickup: "Tampa Bay pickup",
  local_delivery: "Tampa Bay local delivery",
  in_state_shipping: "Florida shipping",
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const order = getOrderByNumber(id);
  if (!order) notFound();
  const view = publicOrder(order);
  const paidHint = query.paid === "1";

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <ClearCart />
      <p className="eyebrow">{view.batchLabel}</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">{view.orderNumber}</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted" role="status">
        {view.paymentState === "paid"
          ? "Payment is in. The kitchen has the batch."
          : view.paymentState === "not_configured"
            ? "Reserved. No card was charged, because Stripe test mode is not configured on this server."
            : paidHint
              ? "Stripe sent you back. If the webhook has not landed yet, the desk still shows this order as awaiting payment."
              : "The order is recorded and waiting on payment."}
      </p>
      <ul className="mt-8 space-y-2 text-sm">
        {view.items.map((item) => (
          <li key={`${item.flavor}-${item.packSize}`} className="flex justify-between">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatCents(item.lineCents)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-6 space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>Fulfillment</dt>
          <dd>
            {FULFILLMENT[view.fulfillment]}
            {view.city ? ` · ${view.city}` : ""}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt>Sales tax</dt>
          <dd>{formatCents(view.taxCents)}</dd>
        </div>
        <div className="flex justify-between font-display text-3xl">
          <dt>Total</dt>
          <dd>{formatCents(view.totalCents)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs text-muted">A note will go to {view.emailMasked} when email is configured.</p>
      <CottageDisclosure className="mt-8" />
      <AllergenLine className="mt-3" />
      <Link href="/shop" className="mt-8 inline-block text-sm underline decoration-leaf underline-offset-4">
        Back to the shop
      </Link>
    </main>
  );
}
