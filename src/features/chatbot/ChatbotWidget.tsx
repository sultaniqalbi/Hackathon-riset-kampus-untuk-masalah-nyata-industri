"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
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

interface FaqApiItem {
  id: string;
  question: string;
  answer: string;
  action?: BotAction;
}

const MENU_SHORTCUTS: Record<string, string> = {
  "1": "lapor",
  "2": "peta",
  "3": "truk",
  "4": "daur ulang",
  "5": "sandi",
};

const WELCOME_MSG: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text:
    "Halo, selamat datang di GeoSirkul! Ada yang bisa kami bantu hari ini?\n\n" +
    "Silakan balas dengan angka menu berikut:\n" +
    "1. Cara melaporkan titik sampah\n" +
    "2. Melihat peta & kapasitas TPS\n" +
    "3. Informasi penjadwalan truk ke TPA\n" +
    "4. Panduan AI daur ulang\n" +
    "5. Bantuan masuk & lupa kata sandi\n" +
    "6. Sesi tanya jawab langsung seputar GeoSirkul\n" +
    "7. Hubungi bantuan (DLH/KLHK atau Admin)",
};

const SYSTEM_ADMIN_KEYWORDS =
  /(akun|login|masuk|daftar|sandi|password|pw|otp|email|error|bug|lemot|gagal|sistem|web|website|aplikasi|qr|verifikasi|blokir|logout|keluar|dashboard|admin|akses)/;

const WASTE_ENV_KEYWORDS =
  /(sampah|plastik|pet|hdpe|organik|anorganik|residu|bakar|dibakar|tps|tpa|sarimukti|liar|sungai|banjir|bau|numpuk|tumpukan|angkut|truk|daur|kompos|kardus|kertas|botol|kaleng|kaca|logam|izin|perizinan|dlh|klhk|limbah|b3|racun|sterofoam|styrofoam|minyak|jelantah)/;

const LOGGED_IN_CONTACTS = [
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
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [botTyping, setBotTyping] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [awaitingContactTopic, setAwaitingContactTopic] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, open, botTyping]);

  if (
    pathname.startsWith("/peta") ||
    pathname.startsWith("/maintenance") ||
    pathname.startsWith("/lacak-truk")
  ) {
    return null;
  }

  function makeId(prefix: string): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `${prefix}-${crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function pushBotReply(text: string, action?: BotAction) {
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current);
    setBotTyping(true);
    replyTimerRef.current = window.setTimeout(() => {
      setBotTyping(false);
      setMessages((prev) => [...prev, { id: makeId("b"), sender: "bot", text, action }]);
    }, 220);
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    const raw = query.trim();
    if (!raw) return;
    setQuery("");

    setMessages((prev) => [...prev, { id: makeId("u"), sender: "user", text: raw }]);
    const lower = raw.toLowerCase();

    if (/^(halo|hai|hi|hello|assalamualaikum|permisi|selamat pagi|selamat siang|selamat sore|selamat malam|pagi|siang|sore|malam)\b/.test(lower)) {
      pushBotReply(
        "Halo, senang bisa membantu Anda! Silakan ketik angka 1–5 atau tuliskan pertanyaan Anda dengan bebas, misalnya: 'cara melapor sampah' atau 'lupa kata sandi'."
      );
      return;
    }

    if (/(terima kasih|makasih|hatur nuhun|nuhun|thanks|baik|oke|siap)/.test(lower) && lower.length < 32) {
      pushBotReply(
        "Sama-sama, semoga informasi ini bermanfaat! Apabila masih ada yang ingin ditanyakan, silakan tulis pesan kembali kapan saja."
      );
      return;
    }

    if (lower === "6") {
      setAwaitingContactTopic(false);
      pushBotReply(
        "Sesi tanya jawab langsung aktif. Silakan tulis pertanyaan Anda seputar GeoSirkul (misalnya: berapa jumlah TPS aktif, apakah sampah plastik aman dibakar, atau bantuan akun)."
      );
      return;
    }

    if (
      lower === "7" ||
      (!awaitingContactTopic &&
        /^(hubungi|kontak|call center|nomor wa|whatsapp|cs|customer service)\b/.test(lower))
    ) {
      setAwaitingContactTopic(true);
      pushBotReply(
        "Boleh dijelaskan dulu masalah apa yang ingin ditanyakan?\n\n" +
          "Sistem akan cek kata kunci pesanmu:\n" +
          "• Masalah sampah, TPS, perizinan, atau daur ulang → kontak DLH / KLHK\n" +
          "• Masalah akun, login, kata sandi, atau bug web → kontak Super Admin"
      );
      return;
    }

    if (awaitingContactTopic) {
      setAwaitingContactTopic(false);
      const isSystemIssue = SYSTEM_ADMIN_KEYWORDS.test(lower);
      const isWasteIssue = WASTE_ENV_KEYWORDS.test(lower);

      if (isSystemIssue && !isWasteIssue) {
        pushBotReply(
          "Terdeteksi kendala akun atau sistem website.\n\n" +
            "Silakan hubungi **Super Admin GeoSirkul** (urusan akun, login, lupa sandi, QR, & bug web):\n" +
            "WA: 08xx-xxxx-xxxx",
          {
            href: "https://wa.me/6280000000000",
            label: "WhatsApp Super Admin",
            external: true,
          }
        );
        return;
      }

      if (isWasteIssue) {
        let dbTip = "";
        try {
          const res = await fetch(`/api/faq?q=${encodeURIComponent(raw)}`);
          const data = (await res.json().catch(() => ({}))) as { items?: FaqApiItem[] };
          if (data.items?.[0]?.answer) {
            dbTip = `${data.items[0].answer}\n\n`;
          }
        } catch {
          // Proceed with DLH/KLHK contact even if DB lookup fails
        }
        pushBotReply(
          `${dbTip}Terdeteksi topik seputar sampah atau lingkungan.\n\n` +
            "Silakan hubungi **DLH Kota Bandung / KLHK Pusat** (urusan sampah liar, TPS/TPA, & perizinan):\n" +
            "WA: 08xx-xxxx-xxxx",
          {
            href: "https://wa.me/6280000000000",
            label: "WhatsApp DLH / KLHK",
            external: true,
          }
        );
        return;
      }

      pushBotReply(
        "Silakan pilih kontak resmi sesuai kebutuhan Anda:\n\n" +
          "• DLH Kota Bandung / KLHK (sampah & perizinan): 08xx-xxxx-xxxx\n" +
          "• Super Admin GeoSirkul (akun & sistem web): 08xx-xxxx-xxxx",
        {
          href: "https://wa.me/6280000000000",
          label: "Hubungi via WhatsApp",
          external: true,
        }
      );
      return;
    }

    const shortcut = MENU_SHORTCUTS[lower];
    if (shortcut) {
      try {
        const res = await fetch(`/api/faq?q=${encodeURIComponent(shortcut)}`);
        const data = (await res.json().catch(() => ({}))) as { items?: FaqApiItem[] };
        const best = data.items?.[0];
        if (best) {
          pushBotReply(best.answer, best.action);
          return;
        }
      } catch {
        // Fallback below
      }
    }

    try {
      const aiRes = await fetch("/api/bantuan-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: raw }),
      });
      const aiData = (await aiRes.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        rejected?: boolean;
        fallback?: boolean;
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
      // Fallback below
    }

    try {
      const res = await fetch(`/api/faq?q=${encodeURIComponent(raw)}`);
      const data = (await res.json().catch(() => ({}))) as {
        items?: FaqApiItem[];
        outOfContext?: boolean;
        rejectionMessage?: string;
      };
      const best = data.items?.[0];
      if (best) {
        pushBotReply(best.answer, best.action);
        return;
      }
      if (data.outOfContext && data.rejectionMessage) {
        pushBotReply(data.rejectionMessage);
        return;
      }
    } catch {
      // Fallback below
    }

    pushBotReply(
      "Mohon maaf, kami belum menemukan informasi yang sesuai di basis data GeoSirkul. Silakan ajukan pertanyaan seputar TPS, peta Bandung, pelaporan, AI daur ulang, atau kunjungi halaman FAQ.",
      { href: "/faq", label: "Buka Halaman FAQ" }
    );
  }

  function resetChat() {
    setQuery("");
    setBotTyping(false);
    setAwaitingContactTopic(false);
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
            className="flex h-[500px] max-h-[calc(100dvh-7rem)] w-[356px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-white shadow-lg"
          >
            <header className="surface-dark flex items-center justify-between bg-[#1D5C53] px-4 py-3 text-white">
              <div>
                <h2 className="text-sm font-bold">
                  {isLoggedIn ? "Kontak Bantuan Resmi" : "Asisten Bantuan GeoSirkul"}
                </h2>
                <p className="text-[11px] text-[#E6F2EF]">
                  {isLoggedIn
                    ? "Hubungi Pemerintah (DLH) & Super Admin"
                    : "Panduan cepat layanan & FAQ"}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {!isLoggedIn && (
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="Mulai ulang percakapan"
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-[#E6F2EF] transition-colors duration-150 hover:bg-white/10"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup panel bantuan"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-[#E6F2EF] transition-colors duration-150 hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {isLoggedIn ? (
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F9FBF9] p-4">
                {LOGGED_IN_CONTACTS.map((c) => {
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
                        className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D5C53] px-3 text-xs font-bold text-white hover:bg-[#15453E]"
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
                        className="btn-tactile inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#1D5C53] bg-white px-3 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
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
                <div className="flex-1 space-y-3 overflow-y-auto bg-[#F9FBF9] p-4 text-xs sm:text-[13px]">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={
                        m.sender === "user"
                          ? "ml-auto max-w-[84%] rounded-xl rounded-br-sm bg-[#1D5C53] px-3.5 py-2.5 text-white"
                          : "mr-auto max-w-[92%] space-y-2.5 rounded-xl rounded-bl-sm border border-[#D1DDD9] bg-white px-3.5 py-2.5 leading-relaxed text-[#1B2A28]"
                      }
                    >
                      <p className="whitespace-pre-line">{m.text}</p>
                      {m.sender === "bot" && m.action && (
                        m.action.external ? (
                          <a
                            href={m.action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E6F2EF] px-3 py-1.5 text-xs font-bold text-[#1D5C53] hover:bg-[#D1DDD9]"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{m.action.label}</span>
                          </a>
                        ) : (
                          <Link
                            href={m.action.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E6F2EF] px-3 py-1.5 text-xs font-bold text-[#1D5C53] hover:bg-[#D1DDD9]"
                          >
                            <span>{m.action.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )
                      )}
                    </div>
                  ))}

                  {botTyping && (
                    <div className="mr-auto inline-flex items-center gap-1.5 rounded-xl rounded-bl-sm border border-[#D1DDD9] bg-white px-3.5 py-2 text-xs text-[#4B5E5B]">
                      <span>Menyiapkan jawaban...</span>
                    </div>
                  )}
                  <div ref={scrollEndRef} />
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="flex items-center gap-2 border-t border-[#D1DDD9] bg-white p-3"
                >
                  <label htmlFor="faq-search-input" className="sr-only">
                    Tulis pertanyaan atau ketik angka 1 sampai 7
                  </label>
                  <input
                    id="faq-search-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      awaitingContactTopic
                        ? "Contoh: lupa akun atau sampah plastik..."
                        : "Tulis pertanyaan atau ketik 1–7..."
                    }
                    className="min-h-[48px] flex-1 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3 text-sm text-[#1B2A28] focus:border-[#1D5C53] focus:bg-white"
                  />
                  <button
                    type="submit"
                    aria-label="Kirim pesan"
                    className="btn-tactile flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-lg bg-[#D97706] text-[#1B2A28] hover:bg-[#C76C06]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        ) : (
          <motion.button
            key="chat-launcher"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka asisten bantuan"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.16 }}
            className="btn-tactile inline-flex h-[48px] w-[48px] items-center justify-center gap-2 rounded-lg border border-[#B45309]/30 bg-[#D97706] text-sm font-bold text-[#1B2A28] shadow-md hover:bg-[#C76C06] sm:w-auto sm:px-4 sm:py-2.5"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Bantuan</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
