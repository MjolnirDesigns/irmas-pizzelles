import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";
import { CottageDisclosure } from "@/components/site/disclosure";

export const metadata: Metadata = {
  title: "Terms",
  description: "Draft terms for Irma's pizzelle pre-orders: batch timing, Florida-only fulfillment, allergens, and refunds.",
};

export default function TermsPage() {
  return (
    <Legal eyebrow="Terms" title="How a pre-order works.">
      <p>Draft for a Florida lawyer to read before launch. This is the kitchen&apos;s operating promise, not a substitute for counsel.</p>
      <p>
        A pre-order means the wafers are not baked yet. The contract is formed when payment succeeds, not when the cylinder is filled. If Stripe is not configured, the page records a reservation and does not charge a card.
      </p>
      <p>
        The batch has a cap in dozen-equivalents. A six is half a dozen. When the cap is reached, checkout refuses the order. A flavor can sell out. The early-bird percent applies to every cylinder in an open batch.
      </p>
      <p>
        These cookies contain wheat, egg, and milk. If you need a kitchen free of those, this product is the wrong one. That is stated before you pay.
      </p>
      <CottageDisclosure />
      <p>
        Sold direct to consumers under Florida Statute 500.80. Not offered wholesale. Pickup, local delivery, and shipping stay inside Florida until the state says otherwise in writing. The gross-sales cap for the cottage operation is not enforced by this website. The owner has to count the year.
      </p>
      <p>
        Refunds, as the kitchen intends them: a full refund if you cancel before the batch is baked; a replacement or refund if a cylinder arrives broken or not as described; no refund for disliking a flavor that was named on the page. Do not mail broken wafers back. Sales tax is shown as $0 until a CPA confirms the exemption.
      </p>
    </Legal>
  );
}
