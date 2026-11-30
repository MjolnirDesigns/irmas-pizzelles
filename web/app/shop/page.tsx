import type { Metadata } from "next";
import { ProductCard } from "@/components/commerce/product-card";
import { SplitText } from "@/components/motion/split-text";
import { FLAVORS, WEIGHT_PLACEHOLDER_NOTE } from "@/lib/catalog";
import { AllergenLine, CottageDisclosure } from "@/components/site/disclosure";

export const metadata: Metadata = {
  title: "Shop",
  description: "Anise and vanilla pizzelle in six- and twelve-cookie cylinders. Early-bird pre-order, Florida only.",
};

export default function ShopPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <p className="eyebrow">Cylinders</p>
      <SplitText as="h1" text="Two flavors. Two heights." className="display mt-3 text-5xl sm:text-7xl" />
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
        A six is the short tube, 4.2 oz. A dozen is the tall one, 8.4 oz. Both weights are placeholders until the wafers are weighed.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {FLAVORS.map((flavor) => (
          <ProductCard key={flavor.id} flavor={flavor} />
        ))}
      </div>
      <div className="mt-12 max-w-2xl space-y-3">
        <AllergenLine />
        <CottageDisclosure />
        <p className="text-xs text-muted">{WEIGHT_PLACEHOLDER_NOTE}</p>
      </div>
    </main>
  );
}
