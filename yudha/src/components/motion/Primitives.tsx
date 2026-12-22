"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import { Check, Loader2 } from "lucide-react";

export const EASE_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * 1. Subtle Scroll Reveal (Landing & editorial sections)
 * opacity: 0 -> 1 + translateY(12px -> 0), 350ms, once: true
 */
export function ScrollReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.35, delay, ease: EASE_STANDARD }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 2. Gentle Image Scale-In & Frame Reveal
 * scale(1.04 -> 1), 500ms ease-out inside overflow-hidden container (zero CLS)
 */
export function ImageReveal({
  children,
  className = "",
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  immediate?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={`overflow-hidden ${className}`.trim()}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`.trim()}>
      <motion.div
        initial={{ scale: 1.04, opacity: 0.92 }}
        animate={immediate ? { scale: 1, opacity: 1 } : undefined}
        whileInView={immediate ? undefined : { scale: 1, opacity: 1 }}
        viewport={immediate ? undefined : { once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function StaggerGroup({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`stagger-item ${className}`.trim()}>{children}</div>;
}

/**
 * 3. Tabular Count-Up
 * tabular-nums, 600ms ease-out, starts once when entering viewport, zero width jitter with Host Grotesk
 */
export function RollingNumber({
  value,
  suffix = "",
  prefix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!inView || prefersReduced) {
      setDisplay(value);
      return;
    }
    if (hasAnimatedRef.current) {
      setDisplay(value);
      return;
    }
    hasAnimatedRef.current = true;
    const duration = 600;
    const start = performance.now();
    const from = Math.max(0, Math.round(value * 0.15));
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, prefersReduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()}>
      {prefix}
      {display.toLocaleString("id-ID")}
      {suffix}
    </span>
  );
}

export function SharedPill({
  layoutId,
  className = "",
}: {
  layoutId: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden="true"
      transition={
        prefersReduced
          ? { duration: 0.05 }
          : { duration: 0.18, ease: EASE_STANDARD }
      }
      className={`pointer-events-none absolute inset-0 rounded-md ${className}`.trim()}
    />
  );
}

export function AnimatedBar({
  percent,
  color = "#165249",
  duration = 0.35,
  className = "",
}: {
  percent: number;
  color?: string;
  duration?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ratio = Math.max(0, Math.min(1, percent / 100));

  return (
    <motion.div
      initial={prefersReduced ? { scaleX: ratio } : { scaleX: 0 }}
      whileInView={{ scaleX: ratio }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: prefersReduced ? 0 : duration, ease: "easeOut" }}
      style={{ transformOrigin: "left center", backgroundColor: color }}
      className={`h-full w-full ${className}`.trim()}
    />
  );
}

export interface MorphButtonProps
  extends Omit<HTMLMotionProps<"button">, "children"> {
  state: "idle" | "loading" | "success";
  idleLabel: React.ReactNode;
  loadingLabel?: string;
  successLabel?: string;
}

export function MorphButton({
  state,
  idleLabel,
  loadingLabel = "Memproses…",
  successLabel = "Berhasil",
  className = "",
  disabled,
  ...rest
}: MorphButtonProps) {
  const isSuccess = state === "success";
  const isLoading = state === "loading";

  return (
    <motion.button
      layout
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-white transition-[transform,background-color,opacity] duration-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 ${
        isSuccess
          ? "bg-[#165249] hover:bg-[#0F3E37]"
          : "bg-[#B45309] hover:bg-[#92400E]"
      } ${className}`.trim()}
      {...rest}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLoading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            <span>{loadingLabel}</span>
          </motion.span>
        ) : isSuccess ? (
          <motion.span
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-2"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{successLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="inline-flex items-center gap-2"
          >
            {idleLabel}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
