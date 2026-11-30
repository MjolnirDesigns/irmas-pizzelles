import { FlavorSelector } from "@/components/commerce/flavor-selector";
import { IngredientPanel } from "@/components/commerce/ingredient-panel";
import { ProcessStory } from "@/components/commerce/process-story";
import { TubeSection } from "@/components/experience/tube-section";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { ParallaxStack } from "@/components/motion/parallax-stack";
import { PressMarquee } from "@/components/motion/marquee";
import { SplitText } from "@/components/motion/split-text";
import { BakeryJsonLd } from "@/components/site/json-ld";
import { DEFAULT_BATCH_LABEL, DEFAULT_EARLY_BIRD_PERCENT } from "@/lib/catalog";

export default function HomePage() {
  return (
    <main>
      <BakeryJsonLd />
      <section className="mx-auto grid min-h-[100svh] max-w-6xl items-end gap-12 px-4 pb-16 pt-28 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-24">
        <div>
          <p className="eyebrow">{DEFAULT_BATCH_LABEL} · {DEFAULT_EARLY_BIRD_PERCENT}% early bird</p>
          <SplitText as="h1" text="Pressed on an iron. Packed in a tube." className="display mt-4 text-[3.1rem] text-espresso sm:text-7xl lg:text-8xl" />
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            Five-inch anise and vanilla pizzelle from a Calabrian recipe, finished in Tampa Bay and stacked in a clear cylinder. Reserve the batch before the iron cools.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticButton href="/reserve" size="lg">Reserve a batch</MagneticButton>
            <MagneticButton href="/shop" variant="ghost" size="lg" className="border-espresso/20 text-espresso">
              Shop the cylinders
            </MagneticButton>
          </div>
        </div>
        <ParallaxStack />
      </section>
      <TubeSection />
      <section id="flavors" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <p className="eyebrow">The two irons</p>
        <SplitText text="Anise, or vanilla." className="display mt-3 text-5xl sm:text-7xl" />
        <div className="mt-12">
          <FlavorSelector />
        </div>
      </section>
      <PressMarquee />
      <ProcessStory />
      <IngredientPanel />
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="rounded-[2rem] bg-espresso px-6 py-14 text-sugar sm:px-12">
          <p className="eyebrow text-leaf-bright">The batch</p>
          <h2 className="display mt-3 max-w-xl text-5xl sm:text-6xl">Eighty dozen, then the iron rests.</h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-sugar/75">
            Pickup in Tampa Bay, local delivery inside a short ZIP list, or a parcel that stays in Florida. Cottage food. Direct to you.
          </p>
          <div className="mt-8">
            <MagneticButton href="/checkout" variant="cream">Go to checkout</MagneticButton>
          </div>
        </div>
      </section>
    </main>
  );
}
