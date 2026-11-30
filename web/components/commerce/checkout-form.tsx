"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  LOCAL_DELIVERY_CENTS,
  SHIPPING_CENTS,
  earlyBirdPriceCents,
  flavorById,
  packById,
  type FulfillmentMethod,
} from "@/lib/catalog";
import { formatCents } from "@/lib/utils";
import { useCart } from "@/components/commerce/cart-context";
import { AllergenLine, CottageDisclosure } from "@/components/site/disclosure";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MagneticButton } from "@/components/motion/magnetic-button";

const METHODS: { id: FulfillmentMethod; label: string; detail: string }[] = [
  { id: "pickup", label: "Pickup", detail: "Tampa Bay. Address confirmed by email. $0." },
  { id: "local_delivery", label: "Local delivery", detail: `ZIP prefixes 335–338, 342, 346. ${formatCents(LOCAL_DELIVERY_CENTS)}.` },
  { id: "in_state_shipping", label: "Florida shipping", detail: `Florida addresses only. ${formatCents(SHIPPING_CENTS)}. Wafers are thin.` },
];

export function CheckoutForm() {
  const cart = useCart();
  const router = useRouter();
  const search = useSearchParams();
  const canceled = search.get("canceled") === "1";
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>("pickup");
  const [marketing, setMarketing] = useState(false);
  const [reorder, setReorder] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shipping = fulfillment === "local_delivery" ? LOCAL_DELIVERY_CENTS : fulfillment === "in_state_shipping" ? SHIPPING_CENTS : 0;
  const goods = cart.lines.reduce((sum, line) => {
    const pack = packById(line.packSize);
    return sum + (pack ? earlyBirdPriceCents(pack.listPriceCents, cart.percent) * line.quantity : 0);
  }, 0);
  const total = goods + shipping;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (cart.lines.length === 0) {
      setError("Choose at least one pack.");
      return;
    }
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const response = await fetch("/api/commerce/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          firstName: form.get("firstName"),
          lastName: form.get("lastName"),
          phone: form.get("phone"),
          items: cart.lines,
          fulfillment,
          address:
            fulfillment === "pickup"
              ? undefined
              : {
                  street: form.get("street"),
                  city: form.get("city"),
                  state: form.get("state"),
                  zipCode: form.get("zipCode"),
                },
          wouldReorderMonthly: reorder,
          thirdFlavorIdea: String(form.get("thirdFlavorIdea") || ""),
          customerNotes: String(form.get("customerNotes") || ""),
          marketingOptIn: marketing,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        checkoutUrl?: string | null;
        orderNumber?: string;
        message?: string;
        paymentsConfigured?: boolean;
      };
      if (!response.ok) throw new Error(data.error || "Checkout failed.");
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      toast(data.message || "Reservation recorded. You were not charged.");
      cart.clear();
      router.push(`/order/${data.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6">
        {canceled ? (
          <p className="rounded-2xl border border-leaf/40 bg-cream-deep px-4 py-3 text-sm" role="status">
            Stripe checkout was canceled. The batch is still in your cart. Nothing was charged.
          </p>
        ) : null}
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <Field name="firstName" label="First name" autoComplete="given-name" required />
          <Field name="lastName" label="Last name" autoComplete="family-name" required />
          <Field name="email" label="Email" type="email" autoComplete="email" required />
          <Field name="phone" label="Phone" type="tel" autoComplete="tel" required />
        </fieldset>
        <fieldset>
          <legend className="text-xs uppercase tracking-[0.16em] text-muted">How it leaves the kitchen</legend>
          <div className="mt-3 grid gap-2">
            {METHODS.map((method) => (
              <label key={method.id} className={`cursor-pointer rounded-2xl border px-4 py-3 ${fulfillment === method.id ? "border-espresso bg-sugar" : "border-espresso/10"}`}>
                <input
                  type="radio"
                  name="fulfillment"
                  value={method.id}
                  checked={fulfillment === method.id}
                  onChange={() => setFulfillment(method.id)}
                  className="mr-2 accent-espresso"
                />
                <span className="text-sm">{method.label}</span>
                <span className="mt-1 block pl-6 text-xs text-muted">{method.detail}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {fulfillment !== "pickup" ? (
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field name="street" label="Street" autoComplete="address-line1" required />
            </div>
            <Field name="city" label="City" autoComplete="address-level2" required />
            <Field name="state" label="State" autoComplete="address-level1" defaultValue="FL" required />
            <Field name="zipCode" label="ZIP" autoComplete="postal-code" required />
          </fieldset>
        ) : null}
        <Field name="customerNotes" label="Note for the kitchen" />
        <Field name="thirdFlavorIdea" label="A third flavor, if you have one" />
        <label className="flex items-start gap-3 text-sm">
          <Checkbox checked={reorder} onCheckedChange={(value) => setReorder(value === true)} />
          <span>I would reorder this monthly.</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <Checkbox checked={marketing} onCheckedChange={(value) => setMarketing(value === true)} />
          <span>Email me about future batches. This stays off unless you check it.</span>
        </label>
        <CottageDisclosure />
        <AllergenLine />
        {error ? (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={pending || cart.lines.length === 0}>
          {pending ? "Reserving" : "Reserve this batch"}
        </Button>
      </div>
      <aside className="paper-card h-fit rounded-3xl p-6">
        <h2 className="font-display text-3xl">The cylinder</h2>
        {cart.lines.length === 0 ? (
          <div className="mt-4">
            <p className="text-sm text-muted">Nothing is reserved yet.</p>
            <div className="mt-4">
              <MagneticButton href="/shop" variant="ghost" className="border-espresso/15 text-espresso">
                Shop
              </MagneticButton>
            </div>
          </div>
        ) : (
          <ul className="mt-4 space-y-3 text-sm">
            {cart.lines.map((line) => {
              const flavor = flavorById(line.flavor);
              const pack = packById(line.packSize);
              if (!flavor || !pack) return null;
              const lineCents = earlyBirdPriceCents(pack.listPriceCents, cart.percent) * line.quantity;
              return (
                <li key={`${line.flavor}-${line.packSize}`} className="flex justify-between gap-3">
                  <span>
                    {flavor.name} {pack.name} × {line.quantity}
                  </span>
                  <span>{formatCents(lineCents)}</span>
                </li>
              );
            })}
          </ul>
        )}
        <dl className="mt-6 space-y-2 border-t border-espresso/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Fulfillment</dt>
            <dd>{formatCents(shipping)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Sales tax</dt>
            <dd>$0.00</dd>
          </div>
          <div className="flex justify-between font-display text-3xl">
            <dt>Total</dt>
            <dd>{formatCents(total)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">
          Sales tax is $0 while a Florida CPA confirms the exemption for these packaged bakery goods. Early bird is {cart.percent}% off list.
        </p>
      </aside>
    </form>
  );
}

function Field({ label, ...props }: React.ComponentProps<"input"> & { label: string }) {
  const id = String(props.name);
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}
