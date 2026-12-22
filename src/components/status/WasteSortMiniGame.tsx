"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Recycle, RotateCcw, Trophy, XCircle } from "lucide-react";

type WasteCategory = "Organik" | "Plastik & PET" | "Kertas & Kardus" | "Logam & Kaca";

interface WasteItem {
  name: string;
  category: WasteCategory;
}

const ITEMS_POOL: WasteItem[] = [
  { name: "Kulit Pisang & Sisa Sayur", category: "Organik" },
  { name: "Daun Kering Taman", category: "Organik" },
  { name: "Ampas Kopi & Teh", category: "Organik" },
  { name: "Botol Air Mineral PET", category: "Plastik & PET" },
  { name: "Tutup Botol HDPE Bersih", category: "Plastik & PET" },
  { name: "Gelas Plastik Minuman Bersih", category: "Plastik & PET" },
  { name: "Kardus Paket Lipat", category: "Kertas & Kardus" },
  { name: "Koran & Kertas Arsip", category: "Kertas & Kardus" },
  { name: "Karton Kemasan Susu Kering", category: "Kertas & Kardus" },
  { name: "Kaleng Minuman Aluminium", category: "Logam & Kaca" },
  { name: "Botol Kaca Sirup Utuh", category: "Logam & Kaca" },
  { name: "Kaleng Biskuit Seng", category: "Logam & Kaca" },
];

const CATEGORIES: WasteCategory[] = ["Organik", "Plastik & PET", "Kertas & Kardus", "Logam & Kaca"];
const TOTAL_ROUNDS = 10;
const BEST_KEY = "geosirkul_sort10_best";

function shuffleQuestions(): WasteItem[] {
  const copy = [...ITEMS_POOL].sort(() => Math.random() - 0.5);
  return copy.slice(0, TOTAL_ROUNDS);
}

export function WasteSortMiniGame() {
  const [questions, setQuestions] = useState<WasteItem[]>(() => ITEMS_POOL.slice(0, TOTAL_ROUNDS));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [history, setHistory] = useState<Array<"correct" | "wrong">>([]);
  const [picked, setPicked] = useState<WasteCategory | null>(null);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setQuestions(shuffleQuestions());
    try {
      const saved = parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
      if (Number.isFinite(saved) && saved > 0) setBestScore(saved);
    } catch {
      // ignore
    }
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const restart = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setQuestions(shuffleQuestions());
    setIdx(0);
    setScore(0);
    setHistory([]);
    setPicked(null);
    setFinished(false);
  }, []);

  function choose(cat: WasteCategory) {
    if (picked !== null || finished) return;
    const current = questions[idx];
    const isCorrect = cat === current.category;
    const nextScore = isCorrect ? score + 10 : score;
    setPicked(cat);
    setScore(nextScore);
    setHistory((prev) => [...prev, isCorrect ? "correct" : "wrong"]);

    timerRef.current = window.setTimeout(() => {
      if (idx + 1 >= TOTAL_ROUNDS) {
        setFinished(true);
        setPicked(null);
        if (nextScore > bestScore) {
          setBestScore(nextScore);
          try {
            localStorage.setItem(BEST_KEY, String(nextScore));
          } catch {
            // ignore
          }
        }
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 650);
  }

  const current = questions[idx] ?? ITEMS_POOL[0];

  return (
    <section
      aria-label="Mini-game edukasi pilah sampah"
      className="rounded-3xl border border-[#D1DDD9] bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6F2EF] text-[#1D5C53]">
            <Recycle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#1B2A28]">
              Sambil Menunggu: Kuis Cepat Pilah Sampah
            </h2>
            <p className="text-xs text-[#4B5E5B]">10 soal singkat edukasi TPS 3R Bandung Raya</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
          <span className="rounded-full bg-[#E6F2EF] px-3 py-1 text-[#1D5C53]">Skor: {score}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-1 text-[#B45309]">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Terbaik: {bestScore}</span>
          </span>
        </div>
      </div>

      {/* Progress Dots */}
      <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => {
          const res = history[i];
          return (
            <span
              key={i}
              className={`h-2 flex-1 rounded-full transition-colors ${
                res === "correct"
                  ? "bg-[#1D5C53]"
                  : res === "wrong"
                    ? "bg-[#B91C1C]"
                    : i === idx && !finished
                      ? "bg-[#D97706]"
                      : "bg-[#E6F2EF]"
              }`}
            />
          );
        })}
      </div>

      {finished ? (
        <div className="enter-soft mt-5 rounded-2xl border border-[#D1DDD9] bg-[#F9FBF9] p-5 text-center space-y-3">
          <p className="text-xs font-bold tracking-wider text-[#1D5C53] uppercase">Ronde Selesai</p>
          <p className="text-2xl font-extrabold tabular-nums text-[#1B2A28]">
            Skor Akhir: {score} / 100
          </p>
          <p className="text-xs text-[#4B5E5B]">
            Pemilahan dari rumah mengurangi beban angkut TPS menuju TPA Regional Sarimukti.
          </p>
          <button
            type="button"
            onClick={restart}
            className="btn-tactile btn-tactile-lift inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#1D5C53] px-5 py-2 text-xs font-bold text-white hover:bg-[#15453E]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Main Lagi</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl border border-[#D1DDD9] bg-[#F9FBF9] p-4 text-center">
            <span className="text-[11px] font-bold text-[#4B5E5B]">
              Soal {idx + 1} dari {TOTAL_ROUNDS} · Masuk kategori manakah sampah ini?
            </span>
            <p className="mt-1 text-lg font-extrabold text-[#1B2A28]">{current.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORIES.map((cat) => {
              const isSelected = picked === cat;
              const isAnswer = cat === current.category;
              let tone =
                "border-[#D1DDD9] bg-white text-[#1B2A28] hover:border-[#1D5C53] hover:bg-[#F9FBF9]";
              if (picked !== null) {
                if (isAnswer) tone = "border-[#1D5C53] bg-[#E6F2EF] text-[#1D5C53]";
                else if (isSelected) tone = "border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]";
              }
              return (
                <button
                  key={cat}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => choose(cat)}
                  className={`btn-tactile flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors sm:text-sm ${tone}`}
                >
                  <span>{cat}</span>
                  {picked !== null && isAnswer && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                  )}
                  {picked !== null && isSelected && !isAnswer && (
                    <XCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
