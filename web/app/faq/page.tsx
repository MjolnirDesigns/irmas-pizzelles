import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CottageDisclosure } from "@/components/site/disclosure";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Cottage food, Florida shipping, allergens, early-bird pricing, and how a pizzelle batch is reserved.",
};

const ITEMS = [
  {
    q: "What is a pizzelle?",
    a: "A thin Italian wafer pressed between the plates of an iron. Irma's are five inches across, anise or vanilla, stacked in a clear cylinder.",
  },
  {
    q: "Why is the price lower than the list?",
    a: "This batch is an early-bird pre-order. The discount, 18% unless the kitchen changes it, is applied to every cylinder while the batch is open. There is no code to type.",
  },
  {
    q: "Where can you send them?",
    a: "Pickup in Tampa Bay, local delivery inside ZIP prefixes 335, 336, 337, 338, 342, and 346, or a parcel to a Florida address. Cottage food from this kitchen does not ship out of state.",
  },
  {
    q: "Are they organic?",
    a: "The front of the site does not say so. Individual ingredients may be named organic only inside an ingredient list, and only with the records to prove it. This launch uses plain names.",
  },
  {
    q: "What allergens are in the wafer?",
    a: "Wheat, egg, and milk. The recipe does not include nuts, sesame, or soy. There is no separate facility claim unless the kitchen actually has that risk.",
  },
  {
    q: "Will I be charged tax?",
    a: "This checkout collects $0 in sales tax while a Florida CPA confirms the bakery-good exemption. Do not treat that as a determination.",
  },
  {
    q: "When is the contract formed?",
    a: "When payment succeeds. A reservation recorded without Stripe is not a charge. A flavor can sell out against the batch cap before the iron is heated.",
  },
  {
    q: "Can a café buy a case?",
    a: "No. Florida cottage food is direct to the consumer. There is no wholesale SKU.",
  },
];

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <p className="eyebrow">Questions</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">Before you reserve.</h1>
      <Accordion type="single" collapsible className="mt-10">
        {ITEMS.map((item) => (
          <AccordionItem key={item.q} value={item.q}>
            <AccordionTrigger>{item.q}</AccordionTrigger>
            <AccordionContent>{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <CottageDisclosure className="mt-10" />
    </main>
  );
}
