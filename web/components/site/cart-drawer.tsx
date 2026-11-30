"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { earlyBirdPriceCents, flavorById, packById } from "@/lib/catalog";
import { formatCents } from "@/lib/utils";
import { useCart } from "@/components/commerce/cart-context";
import { MagneticButton } from "@/components/motion/magnetic-button";

export function CartDrawer() {
  const cart = useCart();
  const reduced = useReducedMotion();
  const discount = cart.subtotalCents - cart.earlyBirdCents;

  return (
    <Dialog.Root open={cart.open} onOpenChange={cart.setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-espresso/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-[80] w-full max-w-md focus:outline-none" aria-describedby={undefined}>
          <motion.div
            className="flex h-full flex-col bg-sugar text-espresso shadow-2xl"
            initial={reduced ? false : { x: "100%" }}
            animate={{ x: 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-espresso/10 px-5 py-4">
              <Dialog.Title className="font-display text-3xl">Your batch</Dialog.Title>
              <Dialog.Close className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-espresso/5" aria-label="Close cart">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {cart.lines.length === 0 ? (
                <p className="text-sm text-muted">The cylinder is empty. Choose anise or vanilla.</p>
              ) : (
                cart.lines.map((line) => {
                  const flavor = flavorById(line.flavor);
                  const pack = packById(line.packSize);
                  if (!flavor || !pack) return null;
                  const unit = earlyBirdPriceCents(pack.listPriceCents, cart.percent);
                  return (
                    <div key={`${line.flavor}-${line.packSize}`} className="flex items-center justify-between gap-3 border-b border-espresso/10 pb-4">
                      <div>
                        <p className="font-display text-2xl">{flavor.name}</p>
                        <p className="text-xs uppercase tracking-[0.16em] text-muted">
                          {pack.name} · {pack.netWeight}
                        </p>
                        <p className="mt-1 text-sm">{formatCents(unit * line.quantity)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-espresso/15" aria-label={`Fewer ${flavor.name} ${pack.name}`} onClick={() => cart.setQuantity(line.flavor, line.packSize, line.quantity - 1)}>
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center tabular-nums">{line.quantity}</span>
                        <button type="button" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-espresso/15" aria-label={`More ${flavor.name} ${pack.name}`} onClick={() => cart.setQuantity(line.flavor, line.packSize, Math.min(12, line.quantity + 1))}>
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <div className="border-t border-espresso/10 px-5 py-5">
              <div className="flex justify-between text-sm">
                <span>List</span>
                <span>{formatCents(cart.subtotalCents)}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm text-leaf">
                <span>Early bird {cart.percent}%</span>
                <span>−{formatCents(discount)}</span>
              </div>
              <div className="mt-2 flex justify-between font-display text-2xl">
                <span>Now</span>
                <span>{formatCents(cart.earlyBirdCents)}</span>
              </div>
              <p className="mt-2 text-xs text-muted">Shipping, pickup, and the cottage line are settled at checkout. Sales tax is $0 pending a CPA.</p>
              <div className="mt-4">
                <MagneticButton href="/checkout" variant="solid" className="w-full" onClick={() => cart.setOpen(false)}>
                  Checkout
                </MagneticButton>
              </div>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
