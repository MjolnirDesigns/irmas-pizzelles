"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import {
  earlyBirdPriceCents,
  flavorById,
  packById,
  DEFAULT_EARLY_BIRD_PERCENT,
  type CartLine,
  type FlavorId,
  type PackSize,
} from "@/lib/catalog";

const STORAGE_KEY = "irmas-asynd-cart-v1";
const EMPTY: CartLine[] = [];

function readStored(): CartLine[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter((line) => flavorById(line.flavor) && packById(line.packSize));
  } catch {
    return EMPTY;
  }
}

let lines: CartLine[] = readStored();
const listeners = new Set<() => void>();

function emit(next: CartLine[]) {
  lines = next;
  if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return lines;
}

function getServerSnapshot() {
  return EMPTY;
}

interface CartContextValue {
  lines: CartLine[];
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (flavor: FlavorId, packSize: PackSize, quantity?: number) => void;
  setQuantity: (flavor: FlavorId, packSize: PackSize, quantity: number) => void;
  remove: (flavor: FlavorId, packSize: PackSize) => void;
  clear: () => void;
  count: number;
  subtotalCents: number;
  earlyBirdCents: number;
  percent: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);
  const percent = DEFAULT_EARLY_BIRD_PERCENT;

  const value = useMemo<CartContextValue>(() => {
    const count = stored.reduce((sum, line) => sum + line.quantity, 0);
    const subtotalCents = stored.reduce((sum, line) => {
      const pack = packById(line.packSize);
      return sum + (pack ? pack.listPriceCents * line.quantity : 0);
    }, 0);
    const earlyBirdCents = stored.reduce((sum, line) => {
      const pack = packById(line.packSize);
      return sum + (pack ? earlyBirdPriceCents(pack.listPriceCents, percent) * line.quantity : 0);
    }, 0);

    return {
      lines: stored,
      open,
      setOpen,
      percent,
      count,
      subtotalCents,
      earlyBirdCents,
      add: (flavor, packSize, quantity = 1) => {
        const current = getSnapshot();
        const existing = current.find((line) => line.flavor === flavor && line.packSize === packSize);
        const next = existing
          ? current.map((line) =>
              line.flavor === flavor && line.packSize === packSize
                ? { ...line, quantity: Math.min(12, line.quantity + quantity) }
                : line,
            )
          : [...current, { flavor, packSize, quantity }];
        emit(next);
        const name = flavorById(flavor)?.name ?? "Pizzelle";
        toast(`${name} added to the batch`, { description: "Early-bird pricing is applied at checkout." });
        setOpen(true);
      },
      setQuantity: (flavor, packSize, quantity) => {
        emit(
          getSnapshot()
            .map((line) => (line.flavor === flavor && line.packSize === packSize ? { ...line, quantity } : line))
            .filter((line) => line.quantity > 0),
        );
      },
      remove: (flavor, packSize) => {
        emit(getSnapshot().filter((line) => !(line.flavor === flavor && line.packSize === packSize)));
      },
      clear: () => {
        if (getSnapshot().length === 0) return;
        emit([]);
      },
    };
  }, [stored, open, percent]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
