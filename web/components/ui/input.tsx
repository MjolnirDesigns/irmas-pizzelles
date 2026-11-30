import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-md border border-espresso/15 bg-sugar px-3 text-sm text-espresso shadow-inner shadow-espresso/5 placeholder:text-muted focus-visible:ring-leaf",
        className,
      )}
      {...props}
    />
  );
}
