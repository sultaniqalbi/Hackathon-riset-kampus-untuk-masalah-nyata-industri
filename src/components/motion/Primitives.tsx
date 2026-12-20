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

const EASE_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? false : "hidden"}
      animate={prefersReduced ? "visible" : undefined}
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: prefersReduced ? 0 : stagger },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.34, ease: EASE_STANDARD },
        },
      }}
      className={`stagger-item ${className}`.trim()}
    >
      {children}
    </motion.div>
  );
}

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

  useEffect(() => {
    if (!inView || prefersReduced) {
      setDisplay(value);
      return;
    }
    const duration = 520;
    const start = performance.now();
    const from = Math.round(value * 0.65);
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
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
          ? { duration: 0.1 }
          : { type: "spring", stiffness: 420, damping: 32 }
      }
      className={`pointer-events-none absolute inset-0 rounded-lg ${className}`.trim()}
    />
  );
}

export function AnimatedBar({
  percent,
  color = "#1D5C53",
  className = "",
}: {
  percent: number;
  color?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ratio = Math.max(0, Math.min(1, percent / 100));

  return (
    <motion.div
      initial={prefersReduced ? { scaleX: ratio } : { scaleX: 0 }}
      whileInView={{ scaleX: ratio }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: prefersReduced ? 0 : 0.45, ease: EASE_STANDARD }}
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
  loadingLabel = "Memproses...",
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
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
        isSuccess
          ? "bg-[#1D5C53] hover:bg-[#15453E]"
          : "bg-[#D97706] hover:bg-[#B45309]"
      } ${className}`.trim()}
      {...rest}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLoading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            <span>{loadingLabel}</span>
          </motion.span>
        ) : isSuccess ? (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.16 }}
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
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-2"
          >
            {idleLabel}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
