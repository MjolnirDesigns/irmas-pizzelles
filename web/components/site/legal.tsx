export function Legal({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">{title}</h1>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-ink/80">{children}</div>
    </main>
  );
}
