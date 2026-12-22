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
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        requestAnimationFrame(() => triggerBtnRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number] | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Halo! Pilih kategori atau cari kata kunci di bawah untuk melihat panduan langsung dari basis data lokal GeoSirkul.",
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

  function closePanel() {
    setOpen(false);
    requestAnimationFrame(() => triggerBtnRef.current?.focus());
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
          text: "Belum ada entri untuk kata kunci tersebut. Coba cari 'peta', 'laporan', 'truk', atau 'AI'.",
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
        text: "Riwayat percakapan dibersihkan. Silakan cari kata kunci atau pilih kategori pertanyaan.",
      },
    ]);
  }

  return (
    <div className="fixed right-4 bottom-20 z-50 lg:right-5 lg:bottom-5">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.section
            key="chat-panel"
            aria-label="Asisten FAQ GeoSirkul"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.05 : 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[520px] w-[356px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-[#CBD7D3] bg-white shadow-xl"
          >
            <header className="surface-dark grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 bg-[#165249] px-4 py-3 text-white">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold">FAQ &amp; Bantuan</h2>
                <p className="truncate text-xs text-[#E6F1EE]">Basis data panduan lokal</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label="Ulangi percakapan"
                  className="flex h-10 w-10 items-center justify-center rounded-md transition-colors duration-150 hover:bg-white/15"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={closePanel}
                  aria-label="Tutup asisten bantuan"
                  className="flex h-10 w-10 items-center justify-center rounded-md transition-colors duration-150 hover:bg-white/15"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div aria-live="polite" className="flex-1 space-y-2.5 overflow-y-auto bg-[#F6F8F6] p-3.5 text-sm">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={
                      m.sender === "user"
                        ? "max-w-[85%] rounded-lg rounded-br-none bg-[#165249] px-3.5 py-2 text-xs font-medium text-white"
                        : "max-w-[88%] rounded-lg rounded-bl-none border border-[#CBD7D3] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#142220]"
                    }
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={scrollEndRef} />
            </div>

            <div className="space-y-2.5 border-t border-[#CBD7D3] bg-white p-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <label htmlFor="faq-chat-search" className="sr-only">
                  Cari pertanyaan FAQ
                </label>
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#485B57]" aria-hidden="true" />
                <input
                  id="faq-chat-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari topik (mis. OTP, peta, laporan)..."
                  className="min-h-[44px] w-full rounded-md border border-[#CBD7D3] bg-[#F6F8F6] pr-3 pl-8 text-xs text-[#142220] focus:border-[#165249]"
                />
              </form>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const selected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveCategory(selected ? null : cat)}
                      className={
                        selected
                          ? "min-h-[32px] rounded-md bg-[#165249] px-2.5 py-1 text-[11px] font-semibold text-white"
                          : "min-h-[32px] rounded-md border border-[#CBD7D3] bg-[#F6F8F6] px-2.5 py-1 text-[11px] font-medium text-[#165249] transition-colors duration-150 hover:bg-[#E6F1EE]"
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="max-h-32 space-y-1.5 overflow-y-auto pr-0.5">
                {searching ? (
                  <p className="py-2 text-center text-xs text-[#485B57]">Mencari di basis data...</p>
                ) : faqItems.length === 0 ? (
                  <div className="py-2 text-center text-xs text-[#485B57]">
                    <p>Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setActiveCategory(null);
                      }}
                      className="mt-1 font-semibold text-[#165249] underline underline-offset-2"
                    >
                      Tampilkan semua topik
                    </button>
                  </div>
                ) : (
                  faqItems.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => askFaq(item)}
                      className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md border border-[#CBD7D3] bg-[#F6F8F6] px-3 py-2 text-left text-xs font-medium text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
                    >
                      <span className="line-clamp-2">{item.question}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#165249]" aria-hidden="true" />
                    </button>
                  ))
                )}
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.button
            ref={triggerBtnRef}
            key="chat-fab"
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.05 : 0.14 }}
            onClick={() => setOpen(true)}
            aria-label="Buka FAQ dan Bantuan"
            className="flex min-h-[48px] items-center gap-2 rounded-md bg-[#165249] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-colors duration-150 hover:bg-[#0F3E37]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Bantuan</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
