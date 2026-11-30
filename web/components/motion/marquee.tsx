const QUOTES = [
  { quote: "Thin enough to see the iron through, and still a snap.", source: "Tasting table note" },
  { quote: "Anise that stays floral, never soapy.", source: "Batch journal" },
  { quote: "The cylinder is the gift. The wafer is the reason.", source: "Studio note" },
  { quote: "A Calabrian iron, a Tampa porch.", source: "Heritage line" },
  { quote: "Vanilla that tastes like browned butter, not extract.", source: "Kitchen log" },
];

export function PressMarquee() {
  const row = [...QUOTES, ...QUOTES];
  return (
    <section className="marquee overflow-hidden border-y border-espresso/10 bg-cream-deep/50 py-6" aria-label="Notes from the kitchen">
      <div className="marquee-track">
        {row.map((item, index) => (
          <p key={`${item.source}-${index}`} className="flex items-baseline gap-4 text-espresso">
            <span className="font-display text-2xl italic">{item.quote}</span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-leaf">{item.source}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
