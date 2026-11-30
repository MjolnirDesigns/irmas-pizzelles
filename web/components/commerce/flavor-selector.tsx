"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { FLAVORS, PACKS, type FlavorId, type PackSize, earlyBirdPriceCents, DEFAULT_EARLY_BIRD_PERCENT } from "@/lib/catalog";
import { formatCents } from "@/lib/utils";
import { useCart } from "@/components/commerce/cart-context";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { AllergenLine } from "@/components/site/disclosure";

export function FlavorSelector({ initial = "anise" }: { initial?: FlavorId }) {
  const [flavorId, setFlavorId] = useState<FlavorId>(initial);
  const [packId, setPackId] = useState<PackSize>("12");
  const flavor = FLAVORS.find((item) => item.id === flavorId) ?? FLAVORS[0];
  const pack = PACKS.find((item) => item.id === packId) ?? PACKS[1];
  const price = earlyBirdPriceCents(pack.listPriceCents, DEFAULT_EARLY_BIRD_PERCENT);
  const cart = useCart();

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="flex justify-center">
        <motion.div
          className="relative flex w-40 items-end justify-center overflow-hidden rounded-[999px] border border-leaf/50 bg-gradient-to-b from-white/50 to-cream-deep shadow-xl"
          animate={{ height: pack.id === "12" ? 300 : 180, backgroundColor: flavor.tint }}
          transition={{ type: "spring", stiffness: 180, damping: 22 }}
          aria-hidden
        >
          <div className="absolute inset-x-3 top-2 h-3 rounded-full border border-leaf/70" />
          <div className="absolute inset-x-3 bottom-2 h-3 rounded-full border border-leaf/70" />
          <div className="mb-6 flex w-full flex-col items-center gap-1">
            {Array.from({ length: pack.cookies }).map((_, index) => (
              <span key={index} className="h-[3px] w-[78%] rounded-full" style={{ background: flavor.pattern, opacity: 0.55 }} />
            ))}
          </div>
        </motion.div>
      </div>
      <div>
        <p className="eyebrow">{flavor.epithet}</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Flavor">
          {FLAVORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFlavorId(item.id)}
              className={`rounded-full border px-4 py-2 text-sm ${flavorId === item.id ? "border-espresso bg-espresso text-sugar" : "border-espresso/15"}`}
              aria-pressed={flavorId === item.id}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">{flavor.description}</p>
        <p className="mt-2 text-sm italic text-espresso/80">{flavor.tasting}</p>
        <div className="mt-5 flex gap-2" role="group" aria-label="Pack size">
          {PACKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPackId(item.id)}
              className={`rounded-2xl border px-4 py-3 text-left ${packId === item.id ? "border-leaf bg-sugar" : "border-espresso/10"}`}
              aria-pressed={packId === item.id}
            >
              <span className="block font-display text-2xl">{item.name}</span>
              <span className="text-xs text-muted">{item.netWeight}</span>
            </button>
          ))}
        </div>
        <p className="mt-5 flex items-baseline gap-3 font-display text-4xl">
          <span>{formatCents(price)}</span>
          <span className="font-sans text-lg font-normal tracking-normal text-muted line-through">{formatCents(pack.listPriceCents)}</span>
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-leaf">Early bird {DEFAULT_EARLY_BIRD_PERCENT}% on this batch</p>
        <AllergenLine className="mt-4" />
        <div className="mt-5">
          <MagneticButton onClick={() => cart.add(flavor.id, pack.id, 1)}>Add to batch</MagneticButton>
        </div>
      </div>
    </div>
  );
}
