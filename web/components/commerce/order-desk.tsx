"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCents } from "@/lib/utils";

interface DeskOrder {
  id: string;
  orderNumber: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  paymentState: string;
  totalCents: number;
  fulfillment: string;
  batchLabel: string;
  trackingNumber?: string;
  adminNotes?: string;
  items: { name: string; quantity: number }[];
  createdAt: string;
}

const STATUSES = ["pending", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"];

export function OrderDesk() {
  const [token, setToken] = useState("");
  const [orders, setOrders] = useState<DeskOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function load(nextToken = token) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/orders", { headers: { "x-admin-token": nextToken } });
      const data = (await response.json()) as { orders?: DeskOrder[]; error?: string; message?: string };
      if (!response.ok) throw new Error(data.message || data.error || "The desk is closed.");
      setOrders(data.orders ?? []);
      sessionStorage.setItem("irmas-admin-token", nextToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The desk is closed.");
    } finally {
      setPending(false);
    }
  }

  async function save(order: DeskOrder, patch: { status?: string; trackingNumber?: string; adminNotes?: string }) {
    const response = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", "x-admin-token": token },
      body: JSON.stringify(patch),
    });
    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error || "Could not update the order.");
      return;
    }
    await load();
  }

  return (
    <div className="mt-8">
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get("token");
          const next = String(value || "");
          setToken(next);
          void load(next);
        }}
      >
        <label className="sr-only" htmlFor="admin-token">
          Admin token
        </label>
        <Input id="admin-token" name="token" type="password" autoComplete="current-password" placeholder="Admin token" className="max-w-sm" />
        <Button type="submit" disabled={pending}>
          {pending ? "Opening" : "Open the desk"}
        </Button>
      </form>
      {error ? (
        <p className="mt-4 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {orders ? (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? <p className="text-sm text-muted">No orders in this store yet.</p> : null}
          {orders.map((order) => (
            <article key={order.id} className="paper-card rounded-3xl p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-3xl">{order.orderNumber}</h2>
                <p className="text-sm">{formatCents(order.totalCents)}</p>
              </div>
              <p className="mt-1 text-sm text-muted">
                {order.firstName} {order.lastName} · {order.email} · {order.fulfillment} · {order.paymentState}
              </p>
              <ul className="mt-3 text-sm">
                {order.items.map((item) => (
                  <li key={item.name}>
                    {item.name} × {item.quantity}
                  </li>
                ))}
              </ul>
              <form
                className="mt-4 grid gap-3 sm:grid-cols-[160px_1fr_auto]"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  void save(order, {
                    status: String(form.get("status") || order.status),
                    trackingNumber: String(form.get("trackingNumber") || ""),
                    adminNotes: String(form.get("adminNotes") || ""),
                  });
                }}
              >
                <select name="status" defaultValue={order.status} className="h-11 rounded-md border border-espresso/15 bg-sugar px-2 text-sm" aria-label={`Status for ${order.orderNumber}`}>
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
                <Input name="trackingNumber" defaultValue={order.trackingNumber || ""} placeholder="Tracking number" aria-label="Tracking number" />
                <Button type="submit">Save</Button>
                <Input name="adminNotes" defaultValue={order.adminNotes || ""} placeholder="Desk note" className="sm:col-span-3" aria-label="Desk note" />
              </form>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
