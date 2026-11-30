import type { Metadata } from "next";
import { ReserveDesk } from "@/components/commerce/reserve-desk";

export const metadata: Metadata = {
  title: "Reserve a batch",
  description: "Early-bird pre-order for Irma's pizzelle. Batch capacity, Tampa pickup, local delivery, and Florida shipping.",
};

export default function ReservePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <p className="eyebrow">Pre-order</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">Reserve a batch.</h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
        The discount is not a code. Every cylinder in an open batch is early-bird priced. A six counts as half a dozen toward the cap.
      </p>
      <ReserveDesk />
    </main>
  );
}
