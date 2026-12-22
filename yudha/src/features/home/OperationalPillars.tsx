"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, CheckCircle2, Eye, EyeOff, QrCode, Truck, User } from "lucide-react";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { EASE_STANDARD, ImageReveal, ScrollReveal } from "@/components/motion/Primitives";
import type { LandingPillarPin, LandingPillarTruck } from "@/lib/landing-data";

const TRUCK_STAGES = [
  {
    label: "Dijadwalkan",
    eta: "Siap berangkat sesuai slot",
    pillClass: "bg-[#E6F1EE] text-[#165249]",
    dotColor: "#165249",
    isMoving: false,
    isArrived: false,
  },
  {
    label: "Sedang Muat di TPS",
    eta: "Estimasi muat 12 mnt",
    pillClass: "bg-[#E6F1EE] text-[#165249]",
    dotColor: "#165249",
    isMoving: false,
    isArrived: false,
  },
  {
    label: "Dalam Pengiriman",
    eta: "ETA 18 mnt",
    pillClass: "bg-[#FEF3C7] text-[#92400E]",
    dotColor: "#D97706",
    isMoving: true,
    isArrived: false,
  },
  {
    label: "Mengantre di TPA",
    eta: "Antrean zona bongkar",
    pillClass: "bg-[#FEF3C7] text-[#92400E]",
    dotColor: "#B45309",
    isMoving: false,
    isArrived: false,
  },
  {
    label: "Sudah Sampai di Lokasi Tujuan",
    eta: "Terverifikasi di TPA",
    pillClass: "bg-[#E6F1EE] text-[#165249]",
    dotColor: "#165249",
    isMoving: false,
    isArrived: true,
  },
] as const;

export function OperationalPillars({
  pins,
  truck,
}: {
  pins: LandingPillarPin[];
  truck: LandingPillarTruck;
}) {
  const prefersReduced = useReducedMotion();
  const { openLogin } = useLoginModal();

  const [activePinId, setActivePinId] = useState<string>(pins[0]?.id ?? "");
  const [showAiOverlay, setShowAiOverlay] = useState(true);
  const [aiScanKey, setAiScanKey] = useState(1);
  const [truckStage, setTruckStage] = useState<number>(truck.initialStageIndex);

  const activePin = pins.find((p) => p.id === activePinId) ?? pins[0];
  const currentTruck = TRUCK_STAGES[truckStage] ?? TRUCK_STAGES[2];
  const progressPct = ((truckStage + 1) / TRUCK_STAGES.length) * 100;

  function toggleAiAudit() {
    setShowAiOverlay((prev) => {
      const next = !prev;
      if (next) setAiScanKey((k) => k + 1);
      return next;
    });
  }

  function advanceTruckSimulation() {
    setTruckStage((prev) => (prev + 1) % TRUCK_STAGES.length);
  }

  return (
    <section
      aria-labelledby="pillars-heading"
      className="mx-auto max-w-[1280px] px-5 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      {/* Header Editorial 2 Sisi */}
      <ScrollReveal>
        <div className="grid gap-4 pb-8 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#165249]">
              Empat pilar operasional
            </p>
            <h2 id="pillars-heading" className="section-title mt-1.5 text-balance text-[#142220]">
              Satu alur kerja dari titik warga hingga TPA
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-[#485B57] lg:col-span-5 lg:justify-self-end lg:text-right">
            Setiap modul terpisah rapi agar mudah digunakan oleh warga, petugas lapangan TPS, hingga
            pemantau DLH.
          </p>
        </div>
      </ScrollReveal>

      {/* 4 Baris Horizontal Terbuka Tanpa Kartu Berulang */}
      <ol className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3]">
        {/* 01 — Peta GIS & Indikasi Kondisi Sekitar TPS (Terhubung ke Top-3 TPS DB) */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tracking-tight text-[#165249] sm:text-2xl">
                01
              </span>
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#142220]">
                Peta GIS &amp; Indikasi Kondisi Sekitar TPS
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#485B57]">
                Zoom progresif dari batas makro Kota dan Kabupaten Bandung hingga radius dampak
                permukiman, pasar, dan aliran sungai. Pin TPS menampilkan nama lokasi secara eksplisit
                beserta persentase tumpukan saat diperbesar.
              </p>
              <div className="pt-1">
                <Link
                  href={activePin ? `/peta?tab=tps&tps=${encodeURIComponent(activePin.code)}` : "/peta"}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-sm font-semibold text-[#142220] underline decoration-[#CBD7D3] underline-offset-4 transition-colors duration-150 hover:text-[#165249] hover:decoration-[#165249]"
                >
                  <span>Lihat cuplikan peta interaktif</span>
                  <ArrowDown className="h-4 w-4 shrink-0 text-[#165249]" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="relative overflow-hidden rounded-xl border border-[#CBD7D3] bg-[#EDF2EE]">
                <ImageReveal>
                  <img
                    src="/images/pillar-gis-map.jpg"
                    alt="Cuplikan peta kartografis GIS Bandung Raya dengan pin kapasitas TPS"
                    width={960}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </ImageReveal>

                {pins.map((pin) => {
                  const selected = pin.id === activePin?.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      aria-label={`${pin.name}: ${pin.status} ${pin.pct}`}
                      aria-pressed={selected}
                      onClick={() => setActivePinId(pin.id)}
                      style={{ left: pin.x, top: pin.y }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2.5 focus-visible:outline-offset-0"
                    >
                      {selected && !prefersReduced && (
                        <motion.span
                          layoutId="pillar-gis-pulse"
                          className="absolute inset-0 rounded-full opacity-30"
                          style={{ backgroundColor: pin.color }}
                          transition={{ duration: 0.2 }}
                        />
                      )}
                      <span
                        className="relative block h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm transition-transform duration-150 group-hover:scale-110"
                        style={{ backgroundColor: pin.color }}
                      />
                    </button>
                  );
                })}

                {activePin && (
                  <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 rounded-md border border-[#CBD7D3] bg-white/95 px-3 py-2 text-xs shadow-sm backdrop-blur-[2px]">
                    <span className="truncate font-semibold text-[#142220]">{activePin.name}</span>
                    <span
                      className="shrink-0 font-mono font-semibold tabular-nums"
                      style={{ color: activePin.color }}
                    >
                      {activePin.status} ({activePin.pct})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </ScrollReveal>
        </li>

        {/* 02 — AI Pendeteksi & Rekomendasi Daur Ulang TPS */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tracking-tight text-[#165249] sm:text-2xl">
                02
              </span>
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#142220]">
                AI Pendeteksi &amp; Rekomendasi Daur Ulang TPS
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#485B57]">
                Foto dokumentasi TPS dan sampah warga dipindai dengan klasifikasi berkode warna:
                Organik, Anorganik Bernilai (Plastik PET/Kardus), dan Residu lengkap dengan estimasi
                nilai olahan.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  aria-pressed={showAiOverlay}
                  onClick={toggleAiAudit}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-sm font-semibold text-[#142220] underline decoration-[#CBD7D3] underline-offset-4 transition-[transform,color] duration-100 hover:text-[#165249] hover:decoration-[#165249] active:scale-[0.98]"
                >
                  <span>{showAiOverlay ? "Sembunyikan audit foto AI" : "Tampilkan audit foto AI"}</span>
                  {showAiOverlay ? (
                    <EyeOff className="h-4 w-4 shrink-0 text-[#165249]" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4 shrink-0 text-[#165249]" aria-hidden="true" />
                  )}
                </button>
                <Link
                  href="/rekomendasi-ai"
                  className="inline-flex min-h-[44px] items-center rounded-md text-sm font-semibold text-[#165249] hover:underline underline-offset-4"
                >
                  Buka Studio AI Daur Ulang
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="relative overflow-hidden rounded-xl border border-[#CBD7D3] bg-[#0E2B26]">
                <ImageReveal>
                  <img
                    src="/images/pillar-ai-tps.jpg"
                    alt="Area pemilahan botol plastik PET dan kompos organik di TPS Bandung"
                    width={960}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </ImageReveal>

                <AnimatePresence>
                  {showAiOverlay && (
                    <div key={aiScanKey} aria-hidden="true" className="pointer-events-none absolute inset-0">
                      <div className="ai-scan-line absolute inset-x-0 top-0 h-full">
                        <div className="h-0.5 w-full bg-[#F59E0B] shadow-[0_0_12px_2px_rgba(245,158,11,0.8)]" />
                      </div>

                      <motion.div
                        initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22, delay: prefersReduced ? 0 : 0.14, ease: EASE_STANDARD }}
                        className="absolute top-[50%] left-[2%] h-[46%] w-[44%] rounded-md border-2 border-[#D97706] bg-[#B45309]/12"
                      >
                        <span className="inline-block rounded-br-md bg-[#B45309] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                          Plastik PET 94%
                        </span>
                      </motion.div>

                      <motion.div
                        initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22, delay: prefersReduced ? 0 : 0.21, ease: EASE_STANDARD }}
                        className="absolute top-[54%] right-[2%] h-[32%] w-[48%] rounded-md border-2 border-[#165249] bg-[#165249]/16"
                      >
                        <span className="inline-block rounded-br-md bg-[#165249] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                          Organik 89%
                        </span>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </ScrollReveal>
        </li>

        {/* 03 — Live Tracking Truk & Antrean TPA (Data Armada Live DB + Simulasi 5 Tahap) */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tracking-tight text-[#165249] sm:text-2xl">
                03
              </span>
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#142220]">
                Live Tracking Truk &amp; Antrean TPA
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#485B57]">
                Pantau 5 tahap perjalanan armada secara langsung: Dijadwalkan, Sedang Muat di TPS,
                Dalam Pengiriman, Mengantre di TPA, hingga Sudah Sampai di Lokasi Tujuan lengkap
                dengan kuota {truck.maxPerSlot} truk per slot TPA Sarimukti.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={advanceTruckSimulation}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-sm font-semibold text-[#142220] underline decoration-[#CBD7D3] underline-offset-4 transition-[transform,color] duration-100 hover:text-[#165249] hover:decoration-[#165249] active:scale-[0.98]"
                >
                  <span>Simulasikan 5 tahap tracking truk</span>
                  <Truck className="h-4 w-4 shrink-0 text-[#165249]" aria-hidden="true" />
                </button>
                <Link
                  href="/peta?tab=truk"
                  className="inline-flex min-h-[44px] items-center rounded-md text-sm font-semibold text-[#165249] hover:underline underline-offset-4"
                >
                  Buka Tracking Truk di Peta
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div
                aria-live="polite"
                className="overflow-hidden rounded-xl border border-[#CBD7D3] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-xs font-semibold text-[#142220]">
                    {truck.plateNumber}{" "}
                    <span className="font-sans font-normal text-[#485B57]">— {truck.tpsName}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-semibold ${currentTruck.pillClass}`}
                  >
                    <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
                      {currentTruck.isMoving && (
                        <span
                          className="live-pulse-ring absolute inset-0 rounded-full"
                          style={{ backgroundColor: currentTruck.dotColor }}
                        />
                      )}
                      <span
                        className="relative h-2 w-2 rounded-full"
                        style={{ backgroundColor: currentTruck.dotColor }}
                      />
                    </span>
                    <span>{currentTruck.label}</span>
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF2EE]">
                    <div
                      className="h-full rounded-full transition-[width,background-color] duration-300 ease-out"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: currentTruck.isMoving ? "#D97706" : "#165249",
                      }}
                    />
                  </div>

                  <div
                    role="group"
                    aria-label="Pilih tahap perjalanan truk"
                    className="grid grid-cols-5 gap-1.5"
                  >
                    {TRUCK_STAGES.map((stage, idx) => {
                      const active = idx === truckStage;
                      return (
                        <button
                          key={stage.label}
                          type="button"
                          aria-label={`Tahap ${idx + 1}: ${stage.label}`}
                          aria-pressed={active}
                          onClick={() => setTruckStage(idx)}
                          className={`min-h-[32px] rounded-md border text-[11px] font-mono font-semibold transition-[transform,background-color,border-color] duration-100 active:scale-[0.97] ${
                            active
                              ? "border-[#165249] bg-[#E6F1EE] text-[#165249]"
                              : idx < truckStage
                                ? "border-[#CBD7D3] bg-[#F6F8F6] text-[#165249]"
                                : "border-[#CBD7D3] bg-white text-[#485B57] hover:border-[#9CB0A9]"
                          }`}
                        >
                          0{idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="split-bar mt-3 text-xs text-[#485B57]">
                  <span className="truncate">Tujuan: TPA Sarimukti (Slot {truck.slotWindow})</span>
                  <span className="font-mono font-semibold text-[#142220] tabular-nums">
                    {currentTruck.eta}
                  </span>
                </div>

                <AnimatePresence initial={false}>
                  {currentTruck.isArrived && (
                    <motion.div
                      key="arrival-card"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0, y: 8 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0, y: 6 }}
                      transition={{ duration: prefersReduced ? 0.08 : 0.26, ease: EASE_STANDARD }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 flex items-center gap-3 rounded-md border border-[#165249]/25 bg-[#E6F1EE] p-3 text-xs">
                        <img
                          src="/images/hero-bandung-waste.jpg"
                          alt="Bukti kedatangan armada di gerbang TPA Sarimukti"
                          width={72}
                          height={54}
                          className="h-12 w-16 shrink-0 rounded-md border border-[#CBD7D3] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 font-semibold text-[#165249]">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Bukti Tiba Terverifikasi</span>
                          </div>
                          <p className="mt-0.5 font-mono text-[11px] text-[#485B57] tabular-nums">
                            Slot {truck.slotWindow} WIB · Gerbang TPA Sarimukti
                          </p>
                        </div>
                        <QrCode className="h-5 w-5 shrink-0 text-[#165249]" aria-hidden="true" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </ScrollReveal>
        </li>

        {/* 04 — Jadwal, Pelaporan & Pemilahan Warga */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tracking-tight text-[#165249] sm:text-2xl">
                04
              </span>
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#142220]">
                Jadwal Angkut &amp; Pelaporan Sampah Warga
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#485B57]">
                Warga dapat memeriksa kesiapan TPS sekitar, melaporkan tumpukan liar beserta foto
                bukti tanpa login, dan memantau tindak lanjut petugas hingga lokasi kembali bersih.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => openLogin("/dashboard")}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-sm font-semibold text-[#142220] underline decoration-[#CBD7D3] underline-offset-4 transition-[transform,color] duration-100 hover:text-[#165249] hover:decoration-[#165249] active:scale-[0.98]"
                >
                  <span>Masuk ke Akun</span>
                  <User className="h-4 w-4 shrink-0 text-[#165249]" aria-hidden="true" />
                </button>
                <Link
                  href="/pelaporan"
                  className="inline-flex min-h-[44px] items-center rounded-md text-sm font-semibold text-[#165249] hover:underline underline-offset-4"
                >
                  Kirim Laporan Tanpa Login
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <figure className="overflow-hidden rounded-xl border border-[#CBD7D3] bg-white">
                <ImageReveal>
                  <img
                    src="/images/pillar-warga-sorting.jpg"
                    alt="Kegiatan pemilahan sampah anorganik dan pengomposan di Bank Sampah Bandung"
                    width={960}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </ImageReveal>
                <figcaption className="split-bar border-t border-[#CBD7D3] px-3.5 py-2 text-xs text-[#485B57]">
                  <span className="truncate">Pemilahan Bank Sampah &amp; TPS 3R</span>
                  <span className="font-medium text-[#165249]">Senin–Sabtu</span>
                </figcaption>
              </figure>
            </div>
          </ScrollReveal>
        </li>
      </ol>
    </section>
  );
}
