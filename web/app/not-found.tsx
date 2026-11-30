import { MagneticButton } from "@/components/motion/magnetic-button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-4 pt-24">
      <p className="eyebrow">404</p>
      <h1 className="display mt-3 text-6xl">This page left the iron.</h1>
      <p className="mt-4 max-w-md text-sm text-muted">The address does not match a flavor, a policy, or a batch.</p>
      <div className="mt-8">
        <MagneticButton href="/">Back to the table</MagneticButton>
      </div>
    </main>
  );
}
