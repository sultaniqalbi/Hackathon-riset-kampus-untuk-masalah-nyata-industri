"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function HoverFaqList({
  items,
  columns = 1,
}: {
  items: FaqItem[];
  columns?: 1 | 2;
}) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (columns === 2) {
    return (
      <dl className="grid gap-3 md:grid-cols-2">
        {items.map((item, idx) => {
          const isOpen = openId === item.id;
          const isLastOdd = items.length % 2 === 1 && idx === items.length - 1;
          return (
            <div
              key={item.id}
              className={`self-start overflow-hidden rounded-lg border transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isLastOdd ? "md:col-span-2" : ""
              } ${
                isOpen
                  ? "border-[#1D5C53] bg-white shadow-sm"
                  : "border-[#D1DDD9] bg-white hover:border-[#1D5C53]/60"
              }`}
            >
              <dt>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors duration-200 hover:bg-[#F9FBF9]"
                >
                  <span className="text-sm font-bold text-[#1B2A28] sm:text-base">
                    {item.question}
                  </span>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 text-[#1D5C53] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isOpen ? "rotate-90" : "rotate-0"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </dt>
              <dd
                id={`faq-panel-${item.id}`}
                aria-hidden={!isOpen}
                className={`grid contain-[layout] transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <p
                    className={`border-t border-[#D1DDD9] bg-[#F9FBF9] px-5 py-4 text-sm leading-relaxed text-[#4B5E5B] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isOpen ? "translate-y-0" : "-translate-y-1.5"
                    }`}
                  >
                    {item.answer}
                  </p>
                </div>
              </dd>
            </div>
          );
        })}
      </dl>
    );
  }

  return (
    <dl className="divide-y divide-[#D1DDD9] overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
      {items.map((item, idx) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={`transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen ? "bg-[#F9FBF9]" : "bg-white"
            }`}
          >
            <dt>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors duration-200 hover:bg-[#F9FBF9] sm:gap-4 sm:px-5"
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
                  className={`h-4 w-4 shrink-0 text-[#1D5C53] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? "rotate-180" : "rotate-0"
                  }`}
                  aria-hidden="true"
                />
              </button>
            </dt>
            <dd
              id={`faq-panel-${item.id}`}
              aria-hidden={!isOpen}
              className={`grid contain-[layout] transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <p
                  className={`border-t border-[#D1DDD9] bg-[#F9FBF9] px-4 py-3.5 text-sm leading-relaxed text-[#4B5E5B] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-5 sm:py-4 sm:pl-12 ${
                    isOpen ? "translate-y-0" : "-translate-y-1.5"
                  }`}
                >
                  {item.answer}
                </p>
              </div>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
