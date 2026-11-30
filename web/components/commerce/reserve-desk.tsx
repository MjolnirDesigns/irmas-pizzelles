"use client";

import { useEffect, useState } from "react";
import { FlavorSelector } from "@/components/commerce/flavor-selector";
import { DEFAULT_BATCH_CAPACITY_DOZENS, DEFAULT_BATCH_LABEL, DEFAULT_EARLY_BIRD_PERCENT } from "@/lib/catalog";

interface Config {
  batchLabel: string;
  batchCapacityDozens: number;
  dozenUnitsRemaining: number;
  dozenUnitsReserved: number;
  earlyBirdPercent: number;
  preorderOpen: boolean;
  preorderCutoff: string | null;
}

export function ReserveDesk() {
  const [config, setConfig] = useState<Config | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/commerce/config")
      .then((response) => response.json())
      .then((data: Config) => {
        if (!cancelled) setConfig(data);
      })
      .catch(() => {
        if (!cancelled) setConfig(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const capacity = config?.batchCapacityDozens ?? DEFAULT_BATCH_CAPACITY_DOZENS;
  const remaining = config?.dozenUnitsRemaining ?? capacity;
  const used = Math.max(0, Math.min(1, (capacity - remaining) / capacity));

  return (
    <div className="mt-12 grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
      <aside className="paper-card h-fit rounded-3xl p-6">
        <p className="eyebrow">{config?.batchLabel ?? DEFAULT_BATCH_LABEL}</p>
        <p className="mt-4 font-display text-5xl">{remaining.toFixed(0)}</p>
        <p className="text-sm text-muted">dozen still open, of {capacity}</p>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-espresso/10" role="meter" aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={capacity - remaining} aria-label="Batch reserved">
          <div className="h-full bg-leaf" style={{ width: `${used * 100}%` }} />
        </div>
        <p className="mt-4 text-sm text-muted">
          {config?.preorderOpen === false ? "This batch is closed." : "The batch is open."} Early bird {config?.earlyBirdPercent ?? DEFAULT_EARLY_BIRD_PERCENT}%.
        </p>
        {config?.preorderCutoff ? <p className="mt-2 text-xs text-muted">Cutoff {config.preorderCutoff}</p> : null}
        <p className="mt-6 text-xs leading-relaxed text-muted">
          Unpaid Stripe sessions hold their dozen until the session expires and the webhook marks them cancelled. Sales tax on this page is $0 pending a CPA.
        </p>
      </aside>
      <FlavorSelector />
    </div>
  );
}
