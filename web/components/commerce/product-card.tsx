"use client";

import Image from "next/image";
import Link from "next/link";
import { earlyBirdPriceCents, DEFAULT_EARLY_BIRD_PERCENT, type Flavor } from "@/lib/catalog";
import { formatCents } from "@/lib/utils";
import { TiltCard } from "@/components/motion/tilt-card";
import { PlaceholderMark } from "@/components/site/disclosure";
import { PACKS } from "@/lib/catalog";

export function ProductCard({ flavor }: { flavor: Flavor }) {
  const dozen = PACKS[1];
  const price = earlyBirdPriceCents(dozen.listPriceCents, DEFAULT_EARLY_BIRD_PERCENT);
  return (
    <TiltCard>
      <Link href={`/p/${flavor.id}`} className="paper-card group block overflow-hidden rounded-3xl">
        <div className="relative aspect-square">
          <Image src={flavor.image} alt={flavor.imageAlt} fill className="object-cover transition duration-700 group-hover:scale-[1.03]" sizes="(min-width: 768px) 40vw, 100vw" />
          <PlaceholderMark />
        </div>
        <div className="p-6">
          <p className="eyebrow">{flavor.epithet}</p>
          <h3 className="mt-2 font-display text-4xl">{flavor.name}</h3>
          <p className="mt-2 text-sm text-muted">{flavor.tasting}</p>
          <p className="mt-4 flex items-baseline gap-2 text-base">
            <span>Dozen {formatCents(price)}</span>
            <span className="text-sm text-muted line-through">{formatCents(dozen.listPriceCents)}</span>
          </p>
        </div>
      </Link>
    </TiltCard>
  );
}
