"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, X, RotateCcw, ChevronRight } from "lucide-react";
import { FAQ_ITEMS, type FaqItem } from "./faq-data";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
}

const CATEGORIES = ["Umum", "Peta & Wilayah", "Input & Laporan", "Truk & TPA", "Marketplace & AI"] as const;

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number] | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Halo! Saya Asisten GeoSirkul. Pilih topik atau pertanyaan di bawah ini untuk panduan cepat.",
    },
  ]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, open, prefersReduced]);

  const visibleFaqs: FaqItem[] = activeCategory
    ? FAQ_ITEMS.filter((f) => f.category === activeCategory)
    : FAQ_ITEMS.slice(0, 5);

  function makeId(prefix: string): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `${prefix}-${crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function askFaq(item: FaqItem) {
    setMessages((prev) => [
      ...prev,
      { id: makeId("u"), sender: "user", text: item.question },
      { id: makeId("b"), sender: "bot", text: item.answer },
    ]);
  }

  function resetChat() {
    setActiveCategory(null);
    setMessages([
      {
        id: makeId("reset"),
        sender: "bot",
        text: "Percakapan direset. Silakan pilih kategori bantuan yang Anda butuhkan.",
      },
    ]);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.section
            key="chat-panel"
            aria-label="Asisten Bantuan GeoSirkul"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0.1 } }
                : { opacity: 0, scale: 0.95, y: 8, transition: { duration: 0.15, ease: "easeIn" } }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "bottom right" }}
            className="flex h-[520px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] shadow-2xl"
          >
            <header className="surface-dark flex items-center justify-between bg-[#1D5C53] px-4 py-3 text-[#FFFFFF]">
              <div>
                <h2 className="text-sm font-bold">Asisten GeoSirkul</h2>
                <p className="text-xs text-[#E6F2EF]">Pilih pertanyaan — respon instan</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label="Ulangi percakapan"
                  className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-white/15"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup asisten bantuan"
                  className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-white/15"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Riwayat pesan */}
            <div aria-live="polite" className="flex-1 space-y-2.5 overflow-y-auto bg-[#F9FBF9] p-3.5 text-sm">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={
                      m.sender === "user"
                        ? "max-w-[85%] rounded-2xl rounded-br-sm bg-[#1D5C53] px-3.5 py-2 text-xs font-medium text-[#FFFFFF]"
                        : "max-w-[88%] rounded-2xl rounded-bl-sm border border-[#D1DDD9] bg-[#FFFFFF] px-3.5 py-2.5 text-xs leading-relaxed text-[#1B2A28]"
                    }
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={scrollEndRef} />
            </div>

            {/* Menu Kategori & Pertanyaan */}
            <div className="border-t border-[#D1DDD9] bg-[#FFFFFF] p-3">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const selected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(selected ? null : cat)}
                      className={
                        selected
                          ? "rounded-full bg-[#D97706] px-2.5 py-1 text-xs font-semibold text-[#FFFFFF]"
                          : "rounded-full bg-[#E6F2EF] px-2.5 py-1 text-xs font-medium text-[#1D5C53] transition-colors hover:bg-[#D1DDD9]"
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                {visibleFaqs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => askFaq(item)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3 py-2 text-left text-xs font-medium text-[#1B2A28] transition-colors hover:border-[#1D5C53] hover:bg-[#E6F2EF]"
                  >
                    <span className="line-clamp-2">{item.question}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.button
            key="chat-fab"
            type="button"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(true)}
            aria-label="Buka asisten bantuan interaktif"
            className="flex min-h-[48px] items-center gap-2 rounded-full bg-[#D97706] px-4 py-3 text-sm font-bold text-[#FFFFFF] shadow-lg transition-colors hover:bg-[#B45309]"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Bantuan</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
