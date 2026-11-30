"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PlaceholderMark } from "@/components/site/disclosure";

const STEPS = [
  {
    title: "Batter",
    copy: "Flour, eggs, cane sugar, and butter, with anise or vanilla at the end. Nothing else is invited.",
    image: "/images/vanilla-stack.jpg",
    alt: "Placeholder photograph suggesting the batter's finished wafer",
  },
  {
    title: "Iron",
    copy: "The plates close. Heat writes the snowflake and the flower into a five-inch wafer.",
    image: "/images/iron-heritage.jpg",
    alt: "Placeholder photograph of the pizzelle iron",
  },
  {
    title: "Cooling",
    copy: "They rest until the snap returns. A warm wafer will bend, and a bent wafer will not travel.",
    image: "/images/anise-wafer.jpg",
    alt: "Placeholder photograph of a cooled anise wafer",
  },
  {
    title: "Packing",
    copy: "Six or twelve, stacked into a clear cylinder. Gold only at the rings. The cookie does the talking.",
    image: "/images/hero-cylinder.jpg",
    alt: "Placeholder photograph of wafers packed in a cylinder",
  },
];

export function ProcessStory() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 960px) and (prefers-reduced-motion: no-preference)", () => {
        if (!track.current || !section.current) return;
        gsap.registerPlugin(ScrollTrigger);
        gsap.set(track.current, { display: "flex", width: "max-content", gap: "1.25rem" });
        gsap.set(track.current.children, { width: "70vw", maxWidth: "48rem", flex: "0 0 auto" });
        const tween = gsap.to(track.current, {
          x: () => -(track.current!.scrollWidth - window.innerWidth + 64),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${track.current!.scrollWidth}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(track.current, { clearProps: "all" });
        };
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} className="overflow-x-hidden bg-espresso text-sugar" aria-label="How a batch is made">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="eyebrow text-leaf-bright">The sequence</p>
        <h2 className="display mt-3 max-w-xl text-5xl sm:text-6xl">Four gestures. One cylinder.</h2>
      </div>
      <div ref={track} className="grid gap-5 px-4 pb-16 sm:grid-cols-2 sm:px-6 lg:px-8">
        {STEPS.map((step, index) => (
          <article key={step.title} className="relative min-w-0 overflow-hidden rounded-3xl bg-espresso-soft">
            <div className="relative aspect-[16/10]">
              <Image src={step.image} alt={step.alt} fill className="object-cover" sizes="(min-width: 1024px) 70vw, 100vw" />
              <PlaceholderMark />
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-leaf-bright">0{index + 1}</p>
              <h3 className="mt-2 font-display text-4xl">{step.title}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-sugar/75">{step.copy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
