"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/commerce/cart-context";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/story", label: "Our Story" },
  { href: "/reserve", label: "Reserve" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function SiteNav() {
  const { count, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "border-b border-espresso/10 bg-cream/80 shadow-sm backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-6">
        <Link href="/" className="font-display text-2xl tracking-tight text-espresso sm:text-3xl">
          Irma&apos;s
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-espresso/80 md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-espresso">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="relative inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm text-espresso hover:bg-espresso/5"
            onClick={() => setOpen(true)}
            aria-label={`Open cart, ${count} packs`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <span className="tabular-nums">{count}</span>
          </button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-espresso hover:bg-espresso/5 md:hidden"
            onClick={() => setMenu(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-espresso/70 backdrop-blur-sm md:hidden" />
          <Dialog.Content className="fixed inset-0 z-[70] flex flex-col bg-espresso px-6 py-6 text-sugar focus:outline-none md:hidden">
            <div className="flex items-center justify-between">
              <Dialog.Title className="font-display text-3xl">Menu</Dialog.Title>
              <Dialog.Close className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10" aria-label="Close menu">
                <X className="h-5 w-5" />
              </Dialog.Close>
            </div>
            <nav className="mt-12 flex flex-col gap-4" aria-label="Mobile">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenu(false)}
                  className="font-display text-5xl leading-none tracking-tight"
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/checkout" onClick={() => setMenu(false)} className="mt-6 text-sm uppercase tracking-[0.18em] text-leaf-bright">
                Checkout
              </Link>
            </nav>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  );
}
