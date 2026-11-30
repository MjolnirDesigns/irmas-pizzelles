import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";

export const metadata: Metadata = {
  title: "Shipping & pickup",
  description: "Tampa Bay pickup, local delivery ZIP prefixes, and Florida-only shipping for Irma's cottage-food pizzelle.",
};

export default function ShippingPage() {
  return (
    <Legal eyebrow="Fulfillment" title="How a cylinder travels.">
      <p>
        Pickup is in the Tampa Bay area. The street address is confirmed by email with the batch window. Pickup is free. The public site does not invent a street address.
      </p>
      <p>
        Local delivery is a flat $5 inside ZIP prefixes 335, 336, 337, 338, 342, and 346. That list is a default, not a promise of every driveway. Change it with LOCAL_DELIVERY_ZIPS when the route is real.
      </p>
      <p>
        Shipping is a flat $8 to Florida ZIP codes 32000–34999 only. A thin five-inch wafer breaks. The mailer has to be drop-tested before parcel is promised as a habit. Shelf life in transit is still being tested. Pack them dry and cool. Do not ship them warm.
      </p>
      <p>
        Out-of-state addresses are refused. Florida cottage food that crosses a state line is treated here as interstate commerce, following the UF/IFAS reading, until FDACS says otherwise in writing.
      </p>
      <p>Neither fee is a live carrier rate. Replace both when the mailer and the zone are known.</p>
    </Legal>
  );
}
