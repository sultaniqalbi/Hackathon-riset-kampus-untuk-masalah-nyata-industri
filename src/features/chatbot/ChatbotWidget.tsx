"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, X, RotateCcw, ChevronRight, Search } from "lucide-react";
import { FAQ_ITEMS, type FaqItem } from "./faq-data";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
}

const CATEGORIES = ["Umum", "Peta & Wilayah", "Pelaporan", "Truk & TPA", "AI Daur Ulang"] as const;

export function ChatbotWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [faqItems, setFaqItems] = useState<FaqItem[]>(FAQ_ITEMS);
  const [searching, setSearching] = useState(false);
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
      text: "Halo! Saya Asisten GeoSirkul. Cari kata kunci atau pilih pertanyaan di bawah untuk melihat jawaban langsung dari basis data lokal.",
    },
  ]);

  // Fetch matching FAQ entries from local DB whenever open/query/category changes
  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (activeCategory) params.set("category", activeCategory);
        const res = await fetch(`/api/faq?${params.toString()}`);
        if (!res.ok) return;
        const data = (await res.json()) as { items?: FaqItem[] };
        if (active && Array.isArray(data.items)) {
          setFaqItems(data.items);
        }
      } catch {
        // Keep cached local list
      } finally {
        if (active) setSearching(false);
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, query, activeCategory]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, open, prefersReduced]);

  if (pathname.startsWith("/peta")) {
    return null;
  }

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

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (faqItems.length > 0) {
      askFaq(faqItems[0]);
      setQuery("");
    } else {
      setMessages((prev) => [
        ...prev,
        { id: makeId("u"), sender: "user", text: trimmed },
        {
          id: makeId("b"),
          sender: "bot",
          text: "Maaf, belum ada jawaban di basis data lokal untuk kata kunci tersebut. Coba kata lain seperti 'peta', 'laporan', 'truk', atau 'AI'.",
        },
      ]);
      setQuery("");
    }
  }

  function resetChat() {
    setActiveCategory(null);
    setQuery("");
    setMessages([
      {
        id: makeId("reset"),
        sender: "bot",
        text: "Percakapan direset. Silakan cari kata kunci atau pilih kategori pertanyaan.",
      },
    ]);
  }

  return (
    <div className="fixed bottom-20 right-4 z-50 lg:bottom-5 lg:right-5">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.section
            key="chat-panel"
            aria-label="Asisten FAQ GeoSirkul"
            style={{ transformOrigin: "bottom right" }}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.72, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0.1 } }
                : { opacity: 0, scale: 0.76, y: 14, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[540px] w-[356px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] shadow-2xl"
          >
            <header className="surface-dark flex items-center justify-between bg-[#1D5C53] px-4 py-3 text-[#FFFFFF]">
              <div>
                <h2 className="text-sm font-bold">FAQ &amp; Bantuan</h2>
                <p className="text-xs text-[#E6F2EF]">Pencarian langsung dari database lokal</p>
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

            <div className="space-y-2 border-t border-[#D1DDD9] bg-[#FFFFFF] p-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <label htmlFor="faq-chat-search" className="sr-only">
                  Cari pertanyaan FAQ
                </label>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
                <input
                  id="faq-chat-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ketik kata kunci (mis: OTP, peta, laporan)..."
                  className="min-h-[40px] w-full rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] pl-8 pr-3 text-xs text-[#1B2A28] focus:border-[#1D5C53] focus:outline-none"
                />
              </form>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const selected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(selected ? null : cat)}
                      className={
                        selected
                          ? "rounded-full bg-[#1D5C53] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF]"
                          : "rounded-full bg-[#E6F2EF] px-2.5 py-1 text-[11px] font-medium text-[#1D5C53] transition-colors hover:bg-[#D1DDD9]"
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="max-h-32 space-y-1.5 overflow-y-auto pr-1">
                {searching ? (
                  <p className="py-2 text-center text-xs text-[#4B5E5B]">Mencari di database...</p>
                ) : faqItems.length === 0 ? (
                  <p className="py-2 text-center text-xs text-[#4B5E5B]">
                    Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  faqItems.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => askFaq(item)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3 py-2 text-left text-xs font-medium text-[#1B2A28] transition-colors hover:border-[#1D5C53] hover:bg-[#E6F2EF]"
                    >
                      <span className="line-clamp-2">{item.question}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                    </button>
                  ))
                )}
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
            aria-label="Buka FAQ & Bantuan"
            className="flex min-h-[48px] items-center gap-2 rounded-full bg-[#1D5C53] px-4 py-3 text-sm font-bold text-[#FFFFFF] shadow-lg transition-colors hover:bg-[#15453E]"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Bantuan</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
