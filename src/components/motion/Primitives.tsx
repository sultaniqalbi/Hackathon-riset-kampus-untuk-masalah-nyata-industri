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

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.92, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration: 0.32, delay, ease: EASE_STANDARD }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ImageReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={`overflow-hidden ${className}`.trim()}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`.trim()}>
      <motion.div
        initial={{ scale: 1.04, opacity: 0.92 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="visible"
      whileInView="visible"
      viewport={{ once: true, amount: 0.02 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger },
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
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={`stagger-item ${className}`.trim()}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.38, ease: EASE_STANDARD },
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
  decimals = 0,
  className = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!inView || prefersReduced) {
      setDisplay(value);
      return;
    }
    if (animatedRef.current) {
      setDisplay(value);
      return;
    }
    animatedRef.current = true;
    const duration = 560;
    const start = performance.now();
    const from = value * 0.55;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (value - from) * eased;
      setDisplay(decimals > 0 ? Number(current.toFixed(decimals)) : Math.round(current));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, decimals, prefersReduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()}>
      {prefix}
      {display.toLocaleString("id-ID", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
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
          ? { duration: 0.08 }
          : { type: "spring", stiffness: 420, damping: 34 }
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
      className={`btn-tactile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
        isSuccess
          ? "bg-[#1D5C53] text-white hover:bg-[#15453E]"
          : "bg-[#D97706] text-[#1B2A28] hover:bg-[#C76C06]"
      } ${className}`.trim()}
      {...rest}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLoading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            <span>{loadingLabel}</span>
          </motion.span>
        ) : isSuccess ? (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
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
