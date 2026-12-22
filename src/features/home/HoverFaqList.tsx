"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function HoverFaqList({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  function canHover() {
    return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }

  return (
    <div className="mt-8 divide-y divide-[#D1DDD9] overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            onMouseEnter={() => {
              if (canHover()) setOpenId(item.id);
            }}
            onMouseLeave={() => {
              if (canHover()) setOpenId((prev) => (prev === item.id ? null : prev));
            }}
            className="transition-colors duration-150 hover:bg-[#F9FBF9]"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#1B2A28] transition-colors duration-150 hover:text-[#1D5C53]"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`size-5 shrink-0 text-[#1D5C53] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={prefersReduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="border-t border-[#D1DDD9] bg-[#F9FBF9] px-5 py-4 text-sm leading-relaxed text-[#4B5E5B]">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
