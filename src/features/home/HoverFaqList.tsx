"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { EASE_STANDARD } from "@/components/motion/Primitives";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function HoverFaqList({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <dl className="divide-y divide-[#D1DDD9] overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            onMouseEnter={() => setOpenId(item.id)}
            onMouseLeave={() => setOpenId((prev) => (prev === item.id ? null : prev))}
            className={`transition-colors duration-150 ${isOpen ? "bg-[#F9FBF9]" : "bg-white"}`}
          >
            <dt>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-[#F9FBF9]"
              >
                <span className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#1D5C53]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-bold text-[#1B2A28] sm:text-base">
                    {item.question}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#1D5C53] transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </dt>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.dd
                  id={`faq-panel-${item.id}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: EASE_STANDARD }}
                  className="overflow-hidden"
                >
                  <p className="border-t border-[#D1DDD9] bg-[#F9FBF9] px-5 py-4 pl-12 text-sm leading-relaxed text-[#4B5E5B]">
                    {item.answer}
                  </p>
                </motion.dd>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </dl>
  );
}
