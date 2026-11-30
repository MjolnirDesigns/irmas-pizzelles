import type { Metadata } from "next";
import { ContactForm } from "@/components/commerce/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to Irma's Pizzelles about a batch, a flavor, or a Tampa Bay pickup.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-4 pb-24 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-2">
      <div>
        <p className="eyebrow">Correspondence</p>
        <h1 className="display mt-3 text-5xl sm:text-7xl">Write the kitchen.</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          Pickup windows, a third flavor, a broken cylinder. The note is saved with the order desk. Marketing mail is a separate box, and it starts unchecked.
        </p>
      </div>
      <ContactForm />
    </main>
  );
}
