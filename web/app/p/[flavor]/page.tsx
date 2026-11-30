import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FlavorSelector } from "@/components/commerce/flavor-selector";
import { PlaceholderMark, AllergenLine, CottageDisclosure } from "@/components/site/disclosure";
import { ProductJsonLd } from "@/components/site/json-ld";
import { FLAVORS, WEIGHT_PLACEHOLDER_NOTE, flavorById, type FlavorId } from "@/lib/catalog";

export function generateStaticParams() {
  return FLAVORS.map((flavor) => ({ flavor: flavor.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ flavor: string }> }): Promise<Metadata> {
  const { flavor: id } = await params;
  const flavor = flavorById(id);
  if (!flavor) return { title: "Flavor" };
  return {
    title: flavor.name,
    description: flavor.description,
    openGraph: { images: [flavor.image] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ flavor: string }> }) {
  const { flavor: id } = await params;
  const flavor = flavorById(id);
  if (!flavor || (id !== "anise" && id !== "vanilla")) notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <ProductJsonLd flavor={flavor} />
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[2rem]">
          <Image src={flavor.image} alt={flavor.imageAlt} fill priority className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
          <PlaceholderMark />
        </div>
        <div>
          <p className="eyebrow">{flavor.epithet}</p>
          <h1 className="display mt-3 text-6xl sm:text-7xl">{flavor.name}</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">{flavor.description}</p>
          <div className="mt-8">
            <FlavorSelector initial={flavor.id as FlavorId} />
          </div>
        </div>
      </div>
      <section className="mt-16 max-w-3xl space-y-4 border-t border-espresso/10 pt-10">
        <h2 className="font-display text-4xl">On the label</h2>
        <p className="text-sm leading-relaxed">{flavor.ingredients}</p>
        <AllergenLine />
        <CottageDisclosure />
        <p className="text-xs text-muted">{WEIGHT_PLACEHOLDER_NOTE}</p>
      </section>
    </main>
  );
}
