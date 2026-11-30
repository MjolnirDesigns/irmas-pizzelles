import Link from "next/link";
import { AllergenLine, CottageDisclosure } from "@/components/site/disclosure";

const GROUPS = [
  {
    title: "Visit",
    links: [
      ["/shop", "Shop"],
      ["/story", "Our Story"],
      ["/reserve", "Reserve a batch"],
      ["/faq", "FAQ"],
      ["/contact", "Contact"],
    ],
  },
  {
    title: "Care",
    links: [
      ["/shipping", "Shipping & pickup"],
      ["/privacy", "Privacy"],
      ["/terms", "Terms"],
      ["/admin", "Order desk"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-espresso/10 bg-cream px-4 py-16 text-espresso sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-4xl">Irma&apos;s Pizzelles</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Thin Italian wafers pressed in Tampa Bay. Direct to you, under Florida&apos;s cottage food law. No wholesale.
          </p>
          <CottageDisclosure className="mt-6" />
          <AllergenLine className="mt-3" />
        </div>
        {GROUPS.map((group) => (
          <div key={group.title}>
            <p className="eyebrow">{group.title}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {group.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-leaf">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-14 flex max-w-6xl flex-col gap-2 border-t border-espresso/10 pt-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Irma&apos;s Pizzelles. Tampa Bay, Florida.</p>
        <p>
          An Asynd showcase by{" "}
          <a className="underline decoration-leaf/50 underline-offset-4" href="https://github.com/MjolnirDesignStudios">
            Mjolnir Design Studios
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
