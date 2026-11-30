import { ALLERGEN_STATEMENT, COTTAGE_FOOD_DISCLOSURE } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function CottageDisclosure({ className }: { className?: string }) {
  return <p className={cn("cottage-disclosure text-ink/80", className)}>{COTTAGE_FOOD_DISCLOSURE}</p>;
}

export function AllergenLine({ className }: { className?: string }) {
  return (
    <p className={cn("text-sm font-medium tracking-wide text-espresso", className)}>
      <span className="sr-only">Allergens. </span>
      {ALLERGEN_STATEMENT}
    </p>
  );
}

export function PlaceholderMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-sugar/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-espresso",
        className,
      )}
    >
      Placeholder — replace with photography
    </span>
  );
}
