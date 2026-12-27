"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  MessageCircle,
  X,
  RotateCcw,
  Send,
  ArrowUpRight,
  Phone,
  ShieldCheck,
  Building2,
  MapPin,
} from "lucide-react";
import { buildLocalGraphifyReply } from "./local-assistant";

interface BotAction {
  href: string;
  label: string;
  external?: boolean;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  action?: BotAction;
}

const WELCOME_MSG: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text: "Haii! Aku Asisten GeoSirkul 😊✨. Mau tanya soal peta TPS Bandung, cara bikin sampah jadi cuan, lapor sampah liar, atau kendala akun? Yuk langsung ngobrol aja!",
};

const THINKING_STAGES = [
  { label: "Membaca pertanyaanmu…", eta: "Estimasi ~2–4 dtk" },
  { label: "Mencari info yang paling pas…", eta: "Estimasi ~2–3 dtk" },
  { label: "Merangkai & memadatkan jawaban…", eta: "Sebentar lagi selesai" },
] as const;

const OFFICIAL_CONTACTS = [
  {
    id: "pemerintah",
    title: "Pemerintah (KLHK Pusat & DLH Bandung)",
    desc: "Urusan perizinan pengelolaan atau pengambilan bahan olahan TPS, pengaduan sampah liar, koordinasi armada DLH, dan kebijakan TPA.",
    phoneDisplay: "08xx-xxxx-xxxx",
    waNumber: "6280000000000",
    Icon: Building2,
  },
  {
    id: "superadmin",
    title: "Super Admin GeoSirkul",
    desc: "Urusan akun pengguna & petugas TPS/TPA, pemulihan akses masuk, pembaruan QR lokasi, serta kendala teknis atau bug website.",
    phoneDisplay: "08xx-xxxx-xxxx",
    waNumber: "6280000000000",
    Icon: ShieldCheck,
  },
] as const;

const OFFICIAL_OFFICES = [
  {
    id: "klhk",
    label: "KLHK (Nasional)",
    address:
      "Jl. Pejompongan Raya No.1, RT.1/RW.3, Bend. Hilir, Kecamatan Tanah Abang, Kota Jakarta Pusat, Daerah Khusus Ibukota Jakarta 10270",
  },
  {
    id: "dlh-bandung",
    label: "DLH Kota Bandung",
    address:
      "Jl. Sadang Tengah No.4-6, Sekeloa, Kecamatan Coblong, Kota Bandung, Jawa Barat 40133",
  },
] as const;

export function ChatbotWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"chat" | "contacts">("chat");
  const [query, setQuery] = useState("");
  const [botTyping, setBotTyping] = useState(false);
  const [thinkingStage, setThinkingStage] = useState(0);
  const [thinkingSec, setThinkingSec] = useState(0);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);

  useEffect(() => {
    if (!botTyping) {
      setThinkingStage(0);
      setThinkingSec(0);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      const elapsedMs = Date.now() - started;
      setThinkingSec(Math.max(1, Math.floor(elapsedMs / 1000)));
      if (elapsedMs >= 2400) setThinkingStage(2);
      else if (elapsedMs >= 1000) setThinkingStage(1);
    }, 300);
    return () => window.clearInterval(timer);
  }, [botTyping]);

  useEffect(() => {
    if (!open) return;
    // Bangunkan layanan AI di background begitu panel dibuka agar respons berikutnya instan
    void fetch("/api/bantuan-ai", { method: "GET" }).catch(() => {});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open && view === "chat") {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, botTyping, open, view]);

  if (pathname?.startsWith("/lacak-truk")) {
    return null;
  }

  function makeId(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function pushBotReply(text: string, action?: BotAction) {
    setMessages((prev) => [
      ...prev,
      { id: makeId("bot"), sender: "bot", text, action },
    ]);
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    const raw = query.trim();
    if (!raw || botTyping) return;

    const userMsg: ChatMessage = { id: makeId("usr"), sender: "user", text: raw };
    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== "welcome" && !m.id.startsWith("reset-"))
      .slice(-8)
      .map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text.slice(0, 1200),
      }));

    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setBotTyping(true);

    const priorHistory = nextHistory.slice(0, -1);

    try {
      const aiRes = await fetch("/api/bantuan-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Beri ruang 6 detik (server hard-timeout 4.5s) agar parafrase hangat sempat selesai
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          message: raw,
          history: priorHistory,
          pagePath: pathname ?? "/",
        }),
      });
      const aiData = (await aiRes.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };
      if (aiRes.ok && aiData.reply) {
        pushBotReply(aiData.reply);
        return;
      }
      if ((aiRes.status === 400 || aiRes.status === 429) && aiData.error) {
        pushBotReply(aiData.error);
        return;
      }
    } catch {
      // Jika jaringan/server lewat 1.85 detik, langsung jawab instan via Graphify lokal (< 2 detik dijamin)
    } finally {
      setBotTyping(false);
    }

    const instantFallback = buildLocalGraphifyReply(raw, priorHistory);
    pushBotReply(instantFallback.reply);
  }

  function resetChat() {
    setQuery("");
    setBotTyping(false);
    setView("chat");
    setMessages([{ ...WELCOME_MSG, id: makeId("reset") }]);
  }

  return (
    <div className="fixed bottom-20 right-4 z-50 lg:bottom-5 lg:right-5">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.section
            key="chat-panel"
            aria-label="Asisten Bantuan GeoSirkul"
            style={{ transformOrigin: "bottom right" }}
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[620px] max-h-[calc(100dvh-6.5rem)] w-[430px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#D1DDD9] bg-white shadow-xl sm:w-[460px] lg:max-h-[calc(100dvh-2.5rem)]"
          >
            <header className="surface-dark flex items-center justify-between gap-2 bg-[#1D5C53] px-4 py-3.5 text-white">
              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-bold">Asisten GeoSirkul</h2>
                <p className="truncate text-xs text-[#E6F2EF]">
                  Tanya langsung seputar sampah &amp; fitur web
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setView((v) => (v === "chat" ? "contacts" : "chat"))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-white/12 px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-white/20"
                >
                  {view === "chat" ? (
                    <>
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kontak</span>
                    </>
                  ) : (
                    <span>Obrolan</span>
                  )}
                </button>
                {view === "chat" && (
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="Mulai ulang percakapan"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#E6F2EF] transition-colors duration-150 hover:bg-white/10"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup panel bantuan"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#E6F2EF] transition-colors duration-150 hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {view === "contacts" ? (
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F9FBF9] p-4">
                {OFFICIAL_CONTACTS.map((c) => {
                  const Icon = c.Icon;
                  return (
                    <div
                      key={c.id}
                      className="space-y-2.5 rounded-xl border border-[#D1DDD9] bg-white p-3.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs font-extrabold text-[#1B2A28]">{c.title}</h3>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[#4B5E5B]">
                            {c.desc}
                          </p>
                          <p className="mt-1 font-mono text-[11px] font-semibold text-[#1D5C53]">
                            WA: {c.phoneDisplay}
                          </p>
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${c.waNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-tactile flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D5C53] px-3 text-xs font-bold text-white hover:bg-[#15453E]"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hubungi via WhatsApp</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  );
                })}

                <div className="space-y-3 rounded-xl border border-[#D1DDD9] bg-[#E6F2EF]/60 p-3.5">
                  <p className="text-xs font-extrabold text-[#1B2A28]">Alamat Kantor Resmi</p>
                  {OFFICIAL_OFFICES.map((office) => (
                    <div
                      key={office.id}
                      className="space-y-2 rounded-lg border border-[#D1DDD9] bg-white p-3"
                    >
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#1B2A28]">{office.label}</p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[#4B5E5B]">
                            {office.address}
                          </p>
                        </div>
                      </div>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-tactile inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#1D5C53] bg-white px-3 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
                      >
                        <span>Buka di Google Maps</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div
                  aria-live="polite"
                  className="flex-1 space-y-3.5 overflow-y-auto overscroll-contain bg-[#F9FBF9] p-4 text-[13px] sm:text-sm"
                >
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={
                        m.sender === "user"
                          ? "ml-auto max-w-[84%] rounded-xl rounded-br-sm bg-[#1D5C53] px-3.5 py-2.5 text-white"
                          : "mr-auto max-w-[92%] space-y-2 rounded-xl rounded-bl-sm border border-[#D1DDD9] bg-white px-3.5 py-2.5 leading-relaxed text-[#1B2A28]"
                      }
                    >
                      <p className="whitespace-pre-line">{m.text}</p>
                      {m.sender === "bot" && m.action && (
                        <Link
                          href={m.action.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E6F2EF] px-3 py-1.5 text-xs font-bold text-[#1D5C53] hover:bg-[#D1DDD9]"
                        >
                          <span>{m.action.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  ))}

                  {botTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mr-auto max-w-[88%] rounded-xl rounded-bl-sm border border-[#D1DDD9] bg-white px-3.5 py-2.5 text-xs text-[#4B5E5B] shadow-2xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#1D5C53] [animation-delay:-0.24s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#1D5C53] [animation-delay:-0.12s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#1D5C53]" />
                        </span>
                        <span className="font-semibold text-[#1B2A28]">
                          {THINKING_STAGES[thinkingStage].label}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] tabular-nums text-[#4B5E5B]">
                        {THINKING_STAGES[thinkingStage].eta}
                        {thinkingSec > 0 ? ` · ${thinkingSec} dtk` : ""}
                      </p>
                    </motion.div>
                  )}
                  <div ref={scrollEndRef} />
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="flex items-end gap-2.5 border-t border-[#D1DDD9] bg-white p-3.5"
                >
                  <label htmlFor="faq-search-input" className="sr-only">
                    Tulis pesan untuk Asisten GeoSirkul
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="faq-search-input"
                    rows={1}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder="Tulis pesanmu di sini..."
                    className="max-h-[120px] min-h-[48px] flex-1 resize-none rounded-xl border border-[#D1DDD9] bg-white px-3.5 py-3 text-sm leading-snug text-[#1B2A28] focus:border-[#1D5C53] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={botTyping || !query.trim()}
                    aria-label="Kirim pesan"
                    className="btn-tactile flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D97706] text-[#1B2A28] hover:bg-[#C76C06] disabled:opacity-50"
                  >
                    <Send className="h-4.5 w-4.5" aria-hidden="true" />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        ) : (
          <motion.button
            key="chat-fab"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka Asisten Bantuan GeoSirkul"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="btn-tactile flex min-h-[48px] items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-bold text-[#1B2A28] shadow-md hover:bg-[#C76C06]"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Bantuan</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
