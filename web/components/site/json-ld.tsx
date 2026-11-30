import { FLAVORS, PACKS, earlyBirdPriceCents, DEFAULT_EARLY_BIRD_PERCENT, type Flavor } from "@/lib/catalog";
import { siteUrl } from "@/lib/utils";

export function BakeryJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: "Irma's Pizzelles",
    url: siteUrl(),
    image: `${siteUrl()}/images/hero-cylinder.jpg`,
    servesCuisine: "Italian",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tampa Bay",
      addressRegion: "FL",
      addressCountry: "US",
    },
    areaServed: { "@type": "State", name: "Florida" },
    description: "Cottage-food pizzelle pressed in Tampa Bay. Anise and vanilla, sold direct to consumers in Florida.",
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function ProductJsonLd({ flavor }: { flavor: Flavor }) {
  const offers = PACKS.map((pack) => ({
    "@type": "Offer",
    priceCurrency: "USD",
    price: (earlyBirdPriceCents(pack.listPriceCents, DEFAULT_EARLY_BIRD_PERCENT) / 100).toFixed(2),
    availability: "https://schema.org/PreOrder",
    url: `${siteUrl()}/p/${flavor.id}`,
    name: `${flavor.name} ${pack.name}`,
    areaServed: "Florida",
  }));
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Irma's ${flavor.name} Pizzelle`,
    description: flavor.description,
    image: `${siteUrl()}${flavor.image}`,
    brand: { "@type": "Brand", name: "Irma's Pizzelles" },
    category: "Italian wafer cookies",
    offers,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function flavorList() {
  return FLAVORS;
}
