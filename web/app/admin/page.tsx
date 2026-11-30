import type { Metadata } from "next";
import { OrderDesk } from "@/components/commerce/order-desk";

export const metadata: Metadata = {
  title: "Order desk",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <p className="eyebrow">Kitchen</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">Order desk</h1>
      <p className="mt-4 max-w-xl text-sm text-muted">
        Opens with ADMIN_TOKEN. The token stays in this browser tab. It is not a password manager and it is not a login.
      </p>
      <OrderDesk />
    </main>
  );
}
