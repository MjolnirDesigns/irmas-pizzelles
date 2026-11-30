import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/commerce/checkout-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Reserve Irma's pizzelle. Florida pickup, Tampa delivery, or in-state shipping. Test-mode card payments only.",
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <p className="eyebrow">Checkout</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">Hold the batch.</h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
        If Stripe test mode is configured, you will leave this page for Checkout. Otherwise the order is saved and you are not charged.
      </p>
      <div className="mt-10">
        <Suspense fallback={<Skeleton className="h-96 rounded-3xl" />}>
          <CheckoutForm />
        </Suspense>
      </div>
    </main>
  );
}
