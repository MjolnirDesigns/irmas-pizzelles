"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { PlaceholderMark } from "@/components/site/disclosure";

const FRAMES = [
  {
    src: "/images/iron-heritage.jpg",
    alt: "Placeholder photograph of a seasoned pizzelle iron",
    className: "left-0 top-8 w-[68%] aspect-[4/3]",
    speed: 40,
  },
  {
    src: "/images/anise-wafer.jpg",
    alt: "Placeholder photograph of a single anise wafer",
    className: "right-0 top-0 w-[46%] aspect-square",
    speed: -30,
  },
  {
    src: "/images/hero-cylinder.jpg",
    alt: "Placeholder photograph of pizzelle stacked in a clear cylinder",
    className: "bottom-0 right-[12%] w-[54%] aspect-[16/10]",
    speed: 70,
  },
];

export function ParallaxStack({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <div ref={ref} className={`relative h-[34rem] overflow-hidden sm:h-[40rem] ${className ?? ""}`}>
      {FRAMES.map((frame) => (
        <Frame key={frame.src} frame={frame} progress={scrollYProgress} reduced={Boolean(reduced)} />
      ))}
    </div>
  );
}

function Frame({
  frame,
  progress,
  reduced,
}: {
  frame: (typeof FRAMES)[number];
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  reduced: boolean;
}) {
  const y = useTransform(progress, [0, 1], reduced ? [0, 0] : [frame.speed, -frame.speed]);
  return (
    <motion.figure style={{ y }} className={`absolute overflow-hidden rounded-2xl shadow-2xl shadow-espresso/20 ${frame.className}`}>
      <Image src={frame.src} alt={frame.alt} fill sizes="(min-width: 768px) 40vw, 80vw" className="object-cover" />
      <PlaceholderMark />
    </motion.figure>
  );
}
