"use client";

import { useEffect, useState } from "react";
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
      text: "Halo! Saya Asisten BandungBersih. Pilih topik atau pertanyaan di bawah ini untuk panduan cepat.",
    },
  ]);

  const visibleFaqs: FaqItem[] = activeCategory
    ? FAQ_ITEMS.filter((f) => f.category === activeCategory)
    : FAQ_ITEMS.slice(0, 5);

  function askFaq(item: FaqItem) {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: item.question },
      { id: `b-${Date.now() + 1}`, sender: "bot", text: item.answer },
    ]);
  }

  function resetChat() {
    setActiveCategory(null);
    setMessages([
      {
        id: "welcome-reset",
        sender: "bot",
        text: "Percakapan direset. Silakan pilih kategori bantuan yang Anda butuhkan.",
      },
    ]);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <section
          aria-label="Asisten Bantuan BandungBersih"
          className="flex h-[520px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] shadow-2xl"
        >
          <header className="flex items-center justify-between bg-[#1D5C53] px-4 py-3 text-[#FFFFFF]">
            <div>
              <h2 className="text-sm font-bold">Asisten Bantuan</h2>
              <p className="text-xs text-[#E6F2EF]">Pilih pertanyaan — respon instan</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                aria-label="Ulangi percakapan"
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup asisten bantuan"
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15"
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
          </div>

          {/* Menu Kategori & Pertanyaan gaya Shopee */}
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
                        : "rounded-full bg-[#E6F2EF] px-2.5 py-1 text-xs font-medium text-[#1D5C53] hover:bg-[#D1DDD9]"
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
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3 py-2 text-left text-xs font-medium text-[#1B2A28] transition hover:border-[#1D5C53] hover:bg-[#E6F2EF]"
                >
                  <span className="line-clamp-2">{item.question}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka asisten bantuan interaktif"
          className="flex min-h-[48px] items-center gap-2 rounded-full bg-[#D97706] px-4 py-3 text-sm font-bold text-[#FFFFFF] shadow-lg transition hover:bg-[#B45309]"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>Bantuan</span>
        </button>
      )}
    </div>
  );
}
