"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MapPin, ClipboardList, QrCode, BarChart3 } from "lucide-react";
import { EASE_STANDARD, ScrollReveal } from "@/components/motion/Primitives";

const STEPS = [
  {
    number: "01",
    role: "Warga",
    title: "Pilah & Lapor",
    shortDesc: "Cek kapasitas TPS terdekat dan laporkan tumpukan liar dengan foto bukti.",
    detail:
      "Warga memilih titik TPS aman di peta atau mengirim laporan titik sampah liar melalui /lapor-sampah (wajib masuk akun, kuota 5 laporan per hari UTC) agar langsung masuk antrean SWK DLH dan petugas TPS.",
    icon: MapPin,
  },
  {
    number: "02",
    role: "Admin TPS",
    title: "Catat Volume TPS",
    shortDesc: "Input setoran harian atau impor CSV untuk memperbarui status kapasitas TPS.",
    detail:
      "Setiap Admin TPS mengelola TPS miliknya sendiri secara terisolasi. Data setoran organik, anorganik, dan residu langsung memperbarui persentase kapasitas di peta tanpa mengira-kira di spreadsheet terpisah.",
    icon: ClipboardList,
  },
  {
    number: "03",
    role: "Sopir & Armada",
    title: "Scan QR Statis Lokasi",
    shortDesc: "Sopir scan QR TPS/TPA dalam radius 500 meter tanpa perlu membuat akun.",
    detail:
      "Setibanya atau sebelum berangkat dari TPS maupun TPA, sopir memindai QR permanen lokasi. Sistem mengecek GPS radius 500m terlebih dahulu, mencatat nama sopir & plat secara akumulatif, dan otomatis menandai status Sedang Perjalanan 30 menit pasca-scan.",
    icon: QrCode,
  },
  {
    number: "04",
    role: "Pemantau DLH & Warga",
    title: "Pantau & Daur Ulang",
    shortDesc: "Pemerintah memantau kinerja wilayah, warga memakai AI rekomendasi olahan.",
    detail:
      "Pemantau DLH/KLHK mengunduh laporan PDF/CSV peringkat TPS dan memantau histori scan truk seluruh Bandung Raya, sementara warga dapat memanfaatkan AI Daur Ulang tanpa batas harian setelah masuk.",
    icon: BarChart3,
  },
] as const;

export function ProcessStepsSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="panduan"
      aria-labelledby="panduan-heading"
      className="border-t border-[#D1DDD9] bg-white py-14 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="grid gap-4 pb-8 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#1D5C53]">Panduan penggunaan</p>
            <h2 id="panduan-heading" className="section-title mt-1.5 text-[#1B2A28]">
              Empat langkah operasional dari sumber hingga TPA
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#4B5E5B] lg:col-span-5 lg:text-right">
            Klik tiap tahap untuk melihat peran warga, pengelola TPS, sopir armada, dan pemantau
            DLH dalam sistem GeoSirkul.
          </p>
        </ScrollReveal>

        <ol className="grid items-start gap-3 lg:grid-cols-4">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isOpen = openIndex === idx;
            return (
              <li
                key={step.number}
                onMouseEnter={() => setOpenIndex(idx)}
                onMouseLeave={() => setOpenIndex((prev) => (prev === idx ? null : prev))}
                className={`flex flex-col overflow-hidden rounded-xl border transition-[transform,border-color,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? "-translate-y-1 border-[#1D5C53] bg-white shadow-md"
                    : "border-[#D1DDD9] bg-[#F9FBF9] hover:border-[#1D5C53]/60 hover:bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                  aria-expanded={isOpen}
                  className="flex min-h-[44px] w-full flex-1 flex-col justify-between p-5 text-left"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold tabular-nums text-[#1D5C53]">
                        {step.number}
                      </span>
                      <span className="rounded-md border border-[#D1DDD9] bg-[#E6F2EF] px-2 py-0.5 text-[11px] font-semibold text-[#1D5C53]">
                        {step.role}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D1DDD9] bg-[#E6F2EF] text-[#1D5C53]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-base font-bold text-[#1B2A28]">{step.title}</h3>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#4B5E5B]">{step.shortDesc}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#D1DDD9] pt-3 text-xs font-semibold text-[#1D5C53]">
                    <span>{isOpen ? "Rincian aktif" : "Lihat rincian"}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: EASE_STANDARD }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-[#D1DDD9] bg-[#E6F2EF]/40 px-5 py-4 text-xs leading-relaxed text-[#1B2A28]">
                        {step.detail}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
