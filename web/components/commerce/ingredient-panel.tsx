"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FLAVORS } from "@/lib/catalog";
import { AllergenLine, CottageDisclosure } from "@/components/site/disclosure";

export function IngredientPanel() {
  const [open, setOpen] = useState(FLAVORS[0].id);
  const reduced = useReducedMotion();
  const flavor = FLAVORS.find((item) => item.id === open) ?? FLAVORS[0];

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <p className="eyebrow">What is in the iron</p>
        <h2 className="display mt-3 text-5xl">Ingredients, named plainly.</h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          No seal, no front-panel claim. The list is the list. Wheat, egg, and milk are in every wafer.
        </p>
        <AllergenLine className="mt-6" />
        <CottageDisclosure className="mt-4" />
      </div>
      <div>
        <div className="flex gap-2" role="tablist" aria-label="Ingredient list by flavor">
          {FLAVORS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={open === item.id}
              onClick={() => setOpen(item.id)}
              className={`rounded-full px-4 py-2 text-sm ${open === item.id ? "bg-espresso text-sugar" : "bg-cream-deep text-espresso"}`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <motion.div
          key={flavor.id}
          role="tabpanel"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="paper-card mt-4 rounded-3xl p-6 sm:p-8"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-leaf">Ingredients</p>
          <p className="mt-3 text-base leading-relaxed text-espresso">{flavor.ingredients}</p>
          <p className="mt-6 text-xs text-muted">
            Weights on the cylinder are placeholders until ten wafers of each flavor are weighed. Baking-powder and extract sub-ingredients should be copied from the packages in the kitchen before a label is printed.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
