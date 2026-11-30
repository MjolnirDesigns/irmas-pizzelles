import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Irma's Pizzelles keeps when you reserve a batch, and what it does not sell.",
};

export default function PrivacyPage() {
  return (
    <Legal eyebrow="Privacy" title="What the kitchen keeps.">
      <p>
        This page is a draft for the owner to review with counsel before a live card is charged. It describes the pre-order site as built.
      </p>
      <p>
        A reservation stores your name, email, phone, flavor, pack, fulfillment choice, and, when you are not picking up, a Florida address. A note and a third-flavor idea are stored if you type them. The marketing box is stored only when you check it. It is unchecked when the form loads.
      </p>
      <p>
        Card numbers are not typed on this site. Stripe hosts the payment page and keeps the card. We store Stripe&apos;s session id and, after a paid webhook, the payment intent id.
      </p>
      <p>
        The list is not sold. Order records stay so the batch can be baked, handed over, and reconciled. To stop batch notes, write through the contact page. To ask for a copy or a deletion of a note that is not needed to complete an order you already paid for, use the same page.
      </p>
      <p>
        Without a database URL, orders live in the server&apos;s memory and, off Vercel, in a local file. They are not a durable book of record until Postgres or Supabase is connected. See the README in <span className="font-medium">web/</span>.
      </p>
    </Legal>
  );
}
