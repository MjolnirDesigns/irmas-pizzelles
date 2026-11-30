import "server-only";

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { FlavorId, FulfillmentMethod, PackSize } from "@/lib/catalog";

export type OrderStatus =
  | "pending"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentState = "awaiting_stripe" | "not_configured" | "paid" | "expired";

export interface OrderItem {
  flavor: FlavorId;
  packSize: PackSize;
  quantity: number;
  name: string;
  unitCents: number;
  lineCents: number;
}

export interface OrderAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: OrderStatus;
  paymentState: PaymentState;
  items: OrderItem[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  fulfillment: FulfillmentMethod;
  address?: OrderAddress;
  marketingOptIn: boolean;
  wouldReorderMonthly: boolean;
  thirdFlavorIdea?: string;
  customerNotes?: string;
  batchLabel: string;
  earlyBirdPercent: number;
  promoCode: "EARLYBIRD";
  isPreorder: true;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  trackingNumber?: string;
  adminNotes?: string;
  createdAt: string;
  paidAt?: string;
}

export interface Customer {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  preferredFlavor?: FlavorId;
  preferredPackSize?: PackSize;
  wouldReorderMonthly?: boolean;
  thirdFlavorIdea?: string;
  marketingOptIn: boolean;
  message?: string;
  updatedAt: string;
}

interface State {
  orders: Order[];
  customers: Customer[];
}

const GLOBAL_KEY = "__irmasOrderState";

/**
 * Orders live in memory, and on a long-running Node process they are also
 * written to web/.data/orders.json so a restart during design review does not
 * forget them. Vercel serverless has no durable disk: set DATABASE_URL and
 * follow the Postgres notes in README.md before taking a real card.
 * There is no Supabase client in this app. The same Order shape is the row.
 */
function diskPath(): string | null {
  if (process.env.VERCEL) return null;
  if (process.env.ORDER_STORE === "memory") return null;
  return path.join(process.cwd(), ".data", "orders.json");
}

function loadState(): State {
  const holder = globalThis as typeof globalThis & { [GLOBAL_KEY]?: State };
  if (holder[GLOBAL_KEY]) return holder[GLOBAL_KEY];
  let state: State = { orders: [], customers: [] };
  const file = diskPath();
  if (file && fs.existsSync(file)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as State;
      state = {
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      };
    } catch (error) {
      console.error("Order file could not be read. Starting empty.", error);
    }
  }
  holder[GLOBAL_KEY] = state;
  return state;
}

function persist(state: State) {
  const file = diskPath();
  if (!file) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(state, null, 2));
}

export function listOrders(): Order[] {
  return loadState().orders;
}

export function getOrderById(id: string): Order | undefined {
  return loadState().orders.find((order) => order.id === id);
}

export function getOrderByNumber(orderNumber: string): Order | undefined {
  return loadState().orders.find((order) => order.orderNumber === orderNumber);
}

export function saveOrder(order: Order): Order {
  const state = loadState();
  state.orders.unshift(order);
  persist(state);
  return order;
}

export function updateOrder(id: string, patch: Partial<Order>): Order | undefined {
  const state = loadState();
  const index = state.orders.findIndex((order) => order.id === id);
  if (index < 0) return undefined;
  state.orders[index] = { ...state.orders[index], ...patch, id: state.orders[index].id };
  persist(state);
  return state.orders[index];
}

export function upsertCustomer(input: Omit<Customer, "id" | "updatedAt">): Customer {
  const state = loadState();
  const email = input.email.toLowerCase();
  const existing = state.customers.find((customer) => customer.email === email);
  if (existing) {
    Object.assign(existing, input, { email, updatedAt: new Date().toISOString() });
    persist(state);
    return existing;
  }
  const created: Customer = {
    ...input,
    email,
    id: `cus_${randomBytes(6).toString("hex")}`,
    updatedAt: new Date().toISOString(),
  };
  state.customers.unshift(created);
  persist(state);
  return created;
}

export function newOrderNumber(): string {
  return `IP-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export function newId(prefix: string): string {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}
