import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-32 sm:px-6" aria-busy="true" aria-live="polite">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-4 h-16 w-2/3" />
      <Skeleton className="mt-8 h-80 w-full rounded-3xl" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    </div>
  );
}
