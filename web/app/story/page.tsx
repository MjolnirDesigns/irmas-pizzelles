import type { Metadata } from "next";
import Image from "next/image";
import { MaskReveal, SplitText } from "@/components/motion/split-text";
import { ParallaxStack } from "@/components/motion/parallax-stack";
import { PlaceholderMark } from "@/components/site/disclosure";
import { MagneticButton } from "@/components/motion/magnetic-button";

export const metadata: Metadata = {
  title: "Our Story",
  description: "Irma learned the iron in Calabria and carried the recipe to America. The wafers are still pressed thin in Tampa Bay.",
};

export default function StoryPage() {
  return (
    <main>
      <header className="mx-auto grid max-w-6xl gap-10 px-4 pb-8 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="eyebrow">Heritage</p>
          <SplitText as="h1" text="A recipe that crossed an ocean." className="display mt-3 text-5xl sm:text-7xl" />
        </div>
        <p className="max-w-md text-sm leading-relaxed text-muted lg:pb-3">
          Irma learned pizzelle in Calabria, at her grandmother&apos;s iron. The wafers were the grandchildren&apos;s favorite, thin enough to shatter and sweet enough to wait for.
        </p>
      </header>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <MaskReveal>
          <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem]">
            <Image src="/images/iron-heritage.jpg" alt="Placeholder photograph of a heritage pizzelle iron" fill className="object-cover" sizes="100vw" priority />
            <PlaceholderMark />
          </div>
        </MaskReveal>
      </div>
      <section className="mx-auto grid max-w-6xl gap-16 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <article className="space-y-8">
          <div>
            <h2 className="font-display text-4xl">Calabria</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              The iron was already old when Irma was young. Anise was the scent of the house. The pattern — a snowflake that is also a flower — was the signature of that particular plate.
            </p>
          </div>
          <div>
            <h2 className="font-display text-4xl">The crossing</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              In the early 1920s, during the First World War, Irma and her family came to America. They did not bring the iron. They brought the order of the batter, and the patience to let a wafer cool before it is touched.
            </p>
          </div>
          <div>
            <h2 className="font-display text-4xl">Tampa Bay</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              This batch is pressed here, under Florida&apos;s cottage food law, and sold only to the person who will eat it. There is no café account and no wholesale tin. The cylinder leaves the kitchen and goes to a porch, a nearby door, or a Florida address.
            </p>
          </div>
          <MagneticButton href="/reserve">Reserve this batch</MagneticButton>
        </article>
        <ParallaxStack />
      </section>
    </main>
  );
}
