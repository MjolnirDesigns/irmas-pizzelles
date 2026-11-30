import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/commerce/cart-context";
import { CursorFollower } from "@/components/motion/cursor-follower";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { CartDrawer } from "@/components/site/cart-drawer";
import { SiteFooter } from "@/components/site/footer";
import { SiteNav } from "@/components/site/nav";
import { siteUrl } from "@/lib/utils";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Irma's Pizzelles",
    template: "%s · Irma's Pizzelles",
  },
  description:
    "Thin Italian pizzelle, anise and vanilla, pressed in Tampa Bay and packed in a clear cylinder. Early-bird pre-order. Florida cottage food, direct to you.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Irma's Pizzelles",
    title: "Irma's Pizzelles",
    description: "Pressed on an iron. Packed in a tube. Anise and vanilla, Tampa Bay.",
  },
  twitter: { card: "summary_large_image", title: "Irma's Pizzelles" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-sugar focus:px-4 focus:py-2">
          Skip to content
        </a>
        <CartProvider>
          <SmoothScroll>
            <SiteNav />
            <CursorFollower />
            {children}
            <SiteFooter />
            <CartDrawer />
          </SmoothScroll>
        </CartProvider>
        <Toaster position="top-center" toastOptions={{ className: "font-sans" }} />
        <Analytics />
      </body>
    </html>
  );
}
