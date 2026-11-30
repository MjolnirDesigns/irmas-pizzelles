"use client";

import dynamic from "next/dynamic";
import { Component, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { FLAVORS, PACKS, type FlavorId, type PackSize } from "@/lib/catalog";
import { Skeleton } from "@/components/ui/skeleton";
import { PlaceholderMark } from "@/components/site/disclosure";
import type { ProgressRef, SceneQuality } from "@/components/experience/pizzelle-scene";

const PizzelleScene = dynamic(() => import("@/components/experience/pizzelle-scene"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none bg-white/5" />,
});

const STAGES = [
  { until: 0.32, label: "The iron closes" },
  { until: 0.5, label: "The pattern takes" },
  { until: 1, label: "They fall into the tube" },
];

function stageLabel(progress: number) {
  return STAGES.find((stage) => progress <= stage.until)?.label ?? STAGES[2].label;
}

function readQuality(): "poster" | SceneQuality {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const narrow = window.matchMedia("(max-width: 760px)").matches;
  const cores = navigator.hardwareConcurrency || 8;
  if (reduced || saveData) return "poster";
  if (narrow || cores <= 4) return "simple";
  return "full";
}

function subscribeQuality(onChange: () => void) {
  const queries = [
    window.matchMedia("(prefers-reduced-motion: reduce)"),
    window.matchMedia("(max-width: 760px)"),
  ];
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

export function TubeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const detected = useSyncExternalStore(subscribeQuality, readQuality, () => "pending" as const);
  const [override, setOverride] = useState<SceneQuality | null>(null);
  const mode = override ?? detected;
  const [flavor, setFlavor] = useState<FlavorId>("anise");
  const [pack, setPack] = useState<PackSize>("12");
  const [label, setLabel] = useState(STAGES[0].label);
  const [failed, setFailed] = useState(false);

  useGSAP(
    () => {
      if (mode === "pending" || mode === "poster") return;
      gsap.registerPlugin(ScrollTrigger);
      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const next = stageLabel(self.progress);
          setLabel((current) => (current === next ? current : next));
        },
      });
      return () => trigger.kill();
    },
    { scope: sectionRef, dependencies: [mode] },
  );

  const poster = mode === "poster" || failed;
  const progress: ProgressRef = progressRef;

  return (
    <section
      id="iron"
      ref={sectionRef}
      className="relative bg-espresso text-sugar"
      style={{ height: poster || mode === "pending" ? "auto" : "240vh" }}
    >
      <div className={poster ? "relative min-h-[80vh]" : "sticky top-0 h-screen overflow-hidden"}>
        <p className="sr-only">
          As the page scrolls, a pizzelle iron presses closed, a snowflake and floral pattern appears on each wafer, and the wafers stack and drop into a clear cylinder.
        </p>
        {mode === "pending" ? <Skeleton className="h-[80vh] w-full rounded-none bg-white/5" /> : null}
        {!poster && mode !== "pending" ? (
          <div className="absolute inset-0" role="img" aria-label="Scroll-driven pizzelle iron and cylinder">
            <SceneBoundary onError={() => setFailed(true)}>
              <PizzelleScene progressRef={progress} flavor={flavor} pack={pack} quality={mode} />
            </SceneBoundary>
          </div>
        ) : null}
        {poster && mode !== "pending" ? <Poster onPlay={() => setOverride("simple")} /> : null}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(27,20,16,0.55)_100%)]" />
        <div className="absolute inset-x-0 top-16 flex items-start justify-between gap-4 p-5 sm:top-20 sm:p-8">
          <div>
            <p className="eyebrow text-leaf-bright">The press</p>
            <p className="mt-2 font-display text-3xl sm:text-5xl">{poster ? "The finished cylinder" : label}</p>
          </div>
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <div className="flex rounded-full border border-white/15 p-1" role="group" aria-label="Flavor in the iron">
              {FLAVORS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFlavor(item.id)}
                  className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.16em] ${flavor === item.id ? "bg-sugar text-espresso" : "text-sugar/80"}`}
                  aria-pressed={flavor === item.id}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="flex rounded-full border border-white/15 p-1" role="group" aria-label="Pack in the cylinder">
              {PACKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPack(item.id)}
                  className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.16em] ${pack === item.id ? "bg-sugar text-espresso" : "text-sugar/80"}`}
                  aria-pressed={pack === item.id}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <a href="#flavors" className="absolute bottom-6 right-6 text-xs uppercase tracking-[0.18em] text-sugar/80 underline-offset-4 hover:underline">
          Skip the iron
        </a>
      </div>
    </section>
  );
}

function Poster({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="relative min-h-[80vh]">
      <Image
        src="/images/hero-cylinder.jpg"
        alt="Placeholder photograph standing in for the animated pizzelle cylinder"
        fill
        priority
        className="object-cover opacity-80"
        sizes="100vw"
      />
      <PlaceholderMark />
      <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/20 to-espresso/40" />
      <button
        type="button"
        onClick={onPlay}
        className="absolute bottom-24 left-6 rounded-full border border-sugar/40 px-4 py-2 text-xs uppercase tracking-[0.18em] text-sugar"
      >
        Play a lighter iron
      </button>
    </div>
  );
}

function SceneBoundary({ children, onError }: { children: React.ReactNode; onError: () => void }) {
  return <BoundaryInner onError={onError}>{children}</BoundaryInner>;
}

class BoundaryInner extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
