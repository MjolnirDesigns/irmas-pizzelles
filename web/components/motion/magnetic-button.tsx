"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const magneticVariants = cva(
  "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-sm tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        solid: "bg-espresso text-sugar hover:bg-espresso-soft focus-visible:ring-offset-cream",
        cream: "bg-sugar text-espresso hover:bg-cream-deep focus-visible:ring-offset-espresso",
        ghost: "border border-current bg-transparent hover:bg-white/10",
        leaf: "bg-leaf text-sugar hover:bg-[#b08a4d]",
      },
      size: {
        md: "h-11",
        lg: "h-13 px-7 text-base",
      },
    },
    defaultVariants: { variant: "solid", size: "md" },
  },
);

type Props = VariantProps<typeof magneticVariants> & {
  children: React.ReactNode;
  className?: string;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
};

export function MagneticButton({
  children,
  className,
  href,
  variant,
  size,
  type = "button",
  disabled,
  onClick,
  ariaLabel,
}: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  function move(event: React.MouseEvent<HTMLSpanElement>) {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.28);
    y.set(dy * 0.35);
    ref.current.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    ref.current.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  function leave() {
    x.set(0);
    y.set(0);
  }

  const classes = cn(magneticVariants({ variant, size }), className);
  const stretch = className?.includes("w-full");
  const face = (
    <>
      <span className="liquid-sheen" aria-hidden />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  return (
    <motion.span
      ref={ref}
      className={stretch ? "flex w-full" : "inline-flex"}
      style={reduced ? undefined : { x: springX, y: springY }}
      onMouseMove={move}
      onMouseLeave={leave}
    >
      {href ? (
        <Link href={href} className={classes} aria-label={ariaLabel} onClick={onClick}>
          {face}
        </Link>
      ) : (
        <button type={type} className={classes} disabled={disabled} onClick={onClick} aria-label={ariaLabel}>
          {face}
        </button>
      )}
    </motion.span>
  );
}
