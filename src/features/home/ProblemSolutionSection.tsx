"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight, X } from "lucide-react";
import { ScrollReveal, EASE_STANDARD } from "@/components/motion/Primitives";

const STEPS = [
  {
    code: "01",
    stepLabel: "01 — Status tidak terbaca",
    title: "Status Penuh/Kosong Tidak Terbaca",
    body: "TPS & TPA tidak tahu kapan bak penuh atau kosong, sehingga truk bisa tetap berangkat ke TPS kosong atau petugas harus lapor manual berulang.",
    statValue: "Buta Status",
    statUnit: "penuh / kosong TPS",
    beforeMetric: "Status manual",
    beforeDetail: "Truk bisa berangkat ke TPS kosong",
    afterTitle: "Indikator Status TPS Real-Time",
    afterMetric: "Aman · Waspada · Kritis",
    afterDetail: "Warga melihat kondisi bak TPS sebelum membuang sampah agar tidak menumpuk",
    expandedDetail:
      "Dengan status kepenuhan yang terpetakan jelas (Aman <70%, Waspada 70–89%, Kritis ≥90%), warga dapat menghindari titik penuh dan petugas bisa bergerak lebih tepat sasaran.",
    sourceLabel: "Wawancara TPS 3R & Arsitektur GeoSirkul AI",
  },
  {
    code: "02",
    stepLabel: "02 — Antrean & biaya",
    title: "Truk Macet, Anggaran Terkuras",
    body: "Kuota TPA Sarimukti dibatasi (~980 ton/hari), memicu antrean truk 2–5 km saat hujan serta membebani biaya darurat.",
    statValue: "Rp77 Jt",
    statUnit: "biaya / hari",
    beforeMetric: "±Rp77 Jt/hari",
    beforeDetail: "Antrean 2–5 km & boros BBM Dexlite",
    afterTitle: "Rute OSRM & QR Absensi Truk",
    afterMetric: "Slot TPA terjadwal",
    afterDetail: "Monitor kuota 4 truk/slot & status Sedang Perjalanan otomatis",
    expandedDetail:
      "Selisih ~200+ ton/hari tertahan memicu biaya penanganan darurat ±Rp385.000/ton (±Rp77 juta/hari) serta menggerus anggaran Dexlite armada DLH dari APBD (±Rp348 miliar).",
    sourceLabel: "Pemprov Jabar, Pemkot Bandung & Riset Lapangan TPS 3R (2025–2026)",
  },
  {
    code: "03",
    stepLabel: "03 — Kapasitas timpang",
    title: "Tempat Pilah Kewalahan",
    body: "Beban dua kecamatan (~100 RW) menembus 60–70 ton/hari, jauh melampaui kapasitas mesin gibrik (5 ton/hari).",
    statValue: "5 vs 70",
    statUnit: "ton / hari",
    beforeMetric: "5 vs 70 ton/hari",
    beforeDetail: "Material bernilai ikut terbuang ke TPA",
    afterTitle: "Pantau Beban 157 TPS Real-Time",
    afterMetric: "Aman <70% · Kritis ≥90%",
    afterDetail: "Pemetaan kapasitas kelurahan agar pengalihan beban merata",
    expandedDetail:
      "Volume harian wilayah Rancasari & Buahbatu (~100 RW) jauh melebihi kapasitas mesin pemilah 5 ton/hari sehingga plastik PET, kardus, dan organik bernilai terbuang ke TPA.",
    sourceLabel: "Wawancara Petugas TPS 3R Rancasari–Buahbatu DLH Kota Bandung (2026)",
  },
  {
    code: "04",
    stepLabel: "04 — Sampah liar luput",
    title: "Titik Rawan Luput Pantauan",
    body: "Tumpukan di tepi sungai dan jembatan rawan banjir belum terlaporkan cepat sehingga lambat ditangani unit SWK DLH.",
    statValue: "Telat",
    statUnit: "luput pantauan",
    beforeMetric: "Telat lapor",
    beforeDetail: "Belum terpetakan dengan foto & GPS",
    afterTitle: "Pelaporan Geotag Warga",
    afterMetric: "Target respon <24 jam",
    afterDetail: "Foto + titik GPS warga langsung masuk antrean petugas TPS/DLH",
    expandedDetail:
      "Tumpukan liar di tepi sungai dan jembatan sering terlambat masuk ke unit Satuan Wilayah Kerja (SWK) DLH maupun layanan pengaduan Mal Pelayanan Publik (MPP) Jl. Sukabumi.",
    sourceLabel: "Wawancara Petugas TPS 3R & Unit SWK DLH Kota Bandung (2026)",
  },
] as const;

export function ProblemSolutionSection() {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  return (
    <section
      id="tentang-kami"
      aria-labelledby="tentang-kami-heading"
      className="border-b border-[#D1DDD9] bg-[#F9FBF9] py-14 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] space-y-10 px-4 sm:px-6 lg:px-8">
        {/* Header Editorial */}
        <ScrollReveal className="border-b border-[#D1DDD9] pb-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#1D5C53]">Akar masalah &amp; solusi</p>
            <h2 id="tentang-kami-heading" className="section-title mt-1.5 text-[#1B2A28]">
              Kenapa sampah Bandung terus tersendat dari TPS hingga TPA?
            </h2>
          </div>
        </ScrollReveal>

        {/* 4-Step Editorial Domino Rail — 2x2 Grid di Tablet (md), Domino Horizontal di Desktop (lg+) */}
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:flex lg:h-[310px] lg:flex-row lg:items-stretch lg:gap-4">
          {STEPS.map((item, idx) => {
            const isExpanded = expandedIdx === idx;
            const isCompressed = expandedIdx !== null && !isExpanded;
            const isActive = idx === activeIdx || isExpanded;
            const widthClass =
              expandedIdx === null
                ? "lg:w-1/4"
                : isExpanded
                  ? "lg:w-[52%]"
                  : "lg:w-[16%]";

            return (
              <li
                key={item.code}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`group w-full min-w-0 lg:h-full lg:transition-[width] lg:duration-300 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${widthClass}`}
              >
                <div
                  onClick={() => {
                    setActiveIdx(idx);
                    setExpandedIdx((prev) => (prev === idx ? null : idx));
                  }}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIdx(idx);
                      setExpandedIdx((prev) => (prev === idx ? null : idx));
                    }
                  }}
                  className={`flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border-l-2 p-5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5C53] ${
                    isExpanded
                      ? "border-[#D97706] bg-white shadow-sm ring-1 ring-[#D1DDD9]"
                      : isActive
                        ? "border-[#D97706] bg-white/75"
                        : "border-[#D1DDD9] bg-transparent hover:border-[#1D5C53] hover:bg-white/50"
                  }`}
                >
                  {/* Header Atas: Angka + Tombol > / X */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1 pr-1 space-y-1">
                      <p
                        className={`break-words font-extrabold tracking-[-0.01em] tabular-nums transition-[font-size,color] duration-300 ${
                          isCompressed
                            ? "text-lg leading-tight xl:text-xl"
                            : "text-[1.65rem] leading-tight sm:text-[2.05rem]"
                        } ${isActive ? "text-[#1D5C53]" : "text-[#1B2A28]"}`}
                      >
                        {item.statValue}
                      </p>
                      <p className="text-xs font-medium leading-snug tracking-normal text-[#4B5E5B]">
                        {item.statUnit}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200 ${
                        isExpanded
                          ? "border-[#1D5C53] bg-[#1D5C53] text-white"
                          : "border-[#D1DDD9] bg-white text-[#4B5E5B] group-hover:border-[#1D5C53] group-hover:text-[#1D5C53]"
                      }`}
                    >
                      {isExpanded ? (
                        <X className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4 rotate-90 transition-transform duration-200 group-hover:translate-y-0.5 lg:rotate-0 lg:group-hover:translate-x-0.5 lg:group-hover:translate-y-0" />
                      )}
                    </span>
                  </div>

                  {/* Konten Tengah: Ringkas saat tertutup, Kiri-Kanan Horizontal saat melebar */}
                  <div className="mt-3 flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:items-start">
                    <div className={isExpanded ? "min-w-0 lg:w-[42%] lg:shrink-0" : "min-w-0 w-full"}>
                      <h3 className="text-[15px] font-bold leading-snug tracking-normal text-[#1B2A28]">
                        {item.title}
                      </h3>
                      <p className={`mt-1.5 text-[13px] leading-[1.55] tracking-normal text-[#4B5E5B] ${isCompressed ? "lg:hidden" : ""}`}>
                        {item.body}
                      </p>
                    </div>

                    {isExpanded && (
                      <motion.div
                        key={`${item.code}-detail`}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: prefersReduced ? 0 : 0.12,
                          ease: EASE_STANDARD,
                        }}
                        className="flex min-w-0 flex-1 flex-col justify-between border-t border-[#D1DDD9] pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5"
                      >
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold text-[#1D5C53]">
                            Rincian Kondisi Lapangan &amp; Dampak
                          </p>
                          <p className="text-[13px] leading-[1.5] text-[#1B2A28]">
                            {item.expandedDetail}
                          </p>
                        </div>
                        <p className="mt-2 font-mono text-[11px] leading-snug text-[#4B5E5B]">
                          Sumber: {item.sourceLabel}
                        </p>
                      </motion.div>
                    )}
                  </div>

                  <p className="mt-2 text-[11px] font-semibold text-[#1D5C53]">
                    {isExpanded ? (
                      "Klik untuk tutup"
                    ) : (
                      <>
                        <span className="lg:hidden">Klik untuk rincian ↓</span>
                        <span className="hidden lg:inline">Klik untuk rincian →</span>
                      </>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
