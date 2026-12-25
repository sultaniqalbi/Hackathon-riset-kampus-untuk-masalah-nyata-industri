"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Lock,
  MapPin,
  Recycle,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { EASE_STANDARD, ScrollReveal } from "@/components/motion/Primitives";

export interface PillarPin {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  pct: number;
  status: "Aman" | "Waspada" | "Kritis";
  color: string;
  x: string;
  y: string;
}

interface WorkflowDef {
  id: "gis" | "kapasitas" | "lapor" | "ai-warga";
  code: string;
  title: string;
  shortTitle: string;
  audience: string;
  summary: string;
  flowSteps: readonly [string, string, string];
  captionTitle: string;
  captionHint: string;
  ctaLabel: string;
  ctaHref?: string;
  loginTarget?: string;
  adminOnlyNote?: string;
  imageSrc: string;
  imageAlt: string;
  sourceName: string;
  sourceYear: string;
  icon: typeof MapPin;
}

const WORKFLOWS: readonly WorkflowDef[] = [
  {
    id: "gis",
    code: "01",
    title: "Alur Peta GIS & TPS Terdekat",
    shortTitle: "Peta GIS & TPS Terdekat",
    audience: "Publik & Warga",
    summary:
      "Pemetaan 431 kelurahan/desa dan 157 titik TPS Bandung Raya sehingga warga mudah melihat persebaran dan kondisi TPS di sekitar rumah.",
    flowSteps: [
      "Buka peta wilayah Bandung Raya",
      "Cari kelurahan atau TPS terdekat",
      "Lihat status kepenuhan terkini",
    ],
    captionTitle: "157 TPS di 431 Kelurahan",
    captionHint: "Peta real-time Bandung Raya",
    ctaLabel: "Buka Peta Geospasial",
    ctaHref: "/peta",
    imageSrc: "/images/wf-01-gis-map.jpg",
    imageAlt: "Ilustrasi minimal peta cekungan Bandung Raya dengan perbukitan hijau dan sungai",
    sourceName: "Koordinat TPS DLH Kota Bandung & BIG",
    sourceYear: "2025",
    icon: MapPin,
  },
  {
    id: "kapasitas",
    code: "02",
    title: "Alur Cek Kapasitas & Pilih TPS Aman",
    shortTitle: "Cek TPS Aman Terdekat",
    audience: "Publik & Warga",
    summary:
      "Indikator warna & teks Aman (<70%), Waspada (70–89%), dan Kritis (≥90%) membantu warga membuang sampah ke TPS yang masih memiliki ruang.",
    flowSteps: [
      "Cek persentase kepenuhan TPS",
      "Hindari TPS berstatus Kritis",
      "Pilih TPS Aman terdekat",
    ],
    captionTitle: "Cek Status TPS",
    captionHint: "Aman <70% · Waspada 70–89% · Kritis ≥90%",
    ctaLabel: "Cek Status TPS di Peta",
    ctaHref: "/peta",
    imageSrc: "/images/card-01-pilah.jpg",
    imageAlt: "Ilustrasi minimal warga memilah sampah ke tempat sampah hijau",
    sourceName: "Standar Indikator Kapasitas TPS GeoSirkul",
    sourceYear: "2026",
    icon: ShieldCheck,
  },
  {
    id: "lapor",
    code: "03",
    title: "Alur Pelaporan Sampah Liar Warga",
    shortTitle: "Pelaporan Sampah Warga",
    audience: "Akun Warga",
    summary:
      "Warga memotret tumpukan sampah liar di tepi jalan atau sungai beserta titik GPS agar langsung masuk antrean tindak lanjut petugas wilayah.",
    flowSteps: [
      "Unggah foto bukti & kunci titik GPS",
      "Masuk antrean petugas wilayah",
      "Pantau penanganan hingga bersih",
    ],
    captionTitle: "Lapor Titik Liar",
    captionHint: "Foto + GPS langsung masuk antrean",
    ctaLabel: "Buat Laporan Sampah Liar",
    loginTarget: "/lapor-sampah",
    imageSrc: "/images/wf-03-lapor-warga.jpg",
    imageAlt: "Ilustrasi minimal warga memotret tumpukan sampah di tepi sungai menggunakan ponsel",
    sourceName: "Alur Pengaduan Geotag Warga & SWK DLH",
    sourceYear: "2026",
    icon: AlertTriangle,
  },
  {
    id: "ai-warga",
    code: "04",
    title: "Alur AI Daur Ulang Warga",
    shortTitle: "AI Daur Ulang Warga",
    audience: "Akun Warga (Tanpa Batas Harian)",
    summary:
      "Dari dashboard warga, foto sampah rumah tangga dipindai AI untuk mengenali jenis material organik/anorganik beserta ide olahan dan estimasi nilai ekonominya.",
    flowSteps: [
      "Foto atau pilih kategori sampah rumah",
      "AI klasifikasi material & nilai jual",
      "Rekomendasi daur ulang sebelum ke TPS",
    ],
    captionTitle: "AI Daur Ulang",
    captionHint: "Kenali jenis & nilai ekonomi sampah",
    ctaLabel: "Coba Studio AI Daur Ulang",
    loginTarget: "/rekomendasi-ai",
    imageSrc: "/images/wf-04-ai-daur-ulang.jpg",
    imageAlt: "Ilustrasi minimal pemilahan botol plastik PET, kardus, dan sampah organik",
    sourceName: "Katalog Nilai Ekonomi TPS 3R Bandung",
    sourceYear: "2026",
    icon: Recycle,
  },
];

export function OperationalPillars({
  pins,
  sarimuktiRit2025,
}: {
  pins: PillarPin[];
  sarimuktiRit2025?: number;
}) {
  const prefersReduced = useReducedMotion();
  const { openLogin } = useLoginModal();
  const { data: session } = useSession();

  const safePins: PillarPin[] =
    pins.length > 0
      ? pins
      : [
          {
            id: "fallback-1",
            code: "TU001",
            name: "TPS Kota Bandung",
            kecamatan: "Bandung",
            pct: 48,
            status: "Aman",
            color: "#1D5C53",
            x: "54%",
            y: "42%",
          },
        ];

  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [stageIdx, setStageIdx] = useState(0);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [mobileTouched, setMobileTouched] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState(safePins[0].id);
  const mobileCarouselRef = useRef<HTMLDivElement | null>(null);
  const programmaticScrollRef = useRef(false);

  // Auto-rotate tiap 5 detik (jeda saat menu dibuka, hover desktop, atau user menyentuh carousel HP)
  const isPaused = expandedIdx !== null || isStageHovered || mobileTouched;
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % WORKFLOWS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Sync horizontal carousel position on mobile when stageIdx changes
  useEffect(() => {
    const el = mobileCarouselRef.current;
    if (!el || typeof window === "undefined" || window.innerWidth >= 1024) return;
    const card = el.children[stageIdx] as HTMLElement | undefined;
    if (!card) return;
    programmaticScrollRef.current = true;
    el.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
    const t = window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 450);
    return () => window.clearTimeout(t);
  }, [stageIdx]);

  function handleMobileScroll() {
    if (programmaticScrollRef.current) return;
    const el = mobileCarouselRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let bestIdx = stageIdx;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, idx) => {
      const c = child as HTMLElement;
      const dist = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    if (bestIdx !== stageIdx) {
      setStageIdx(bestIdx);
    }
  }

  function toggleRow(idx: number) {
    setExpandedIdx((prev) => (prev === idx ? null : idx));
    setStageIdx(idx);
  }

  const activeWorkflow = WORKFLOWS[stageIdx] ?? WORKFLOWS[0];
  const activePin = safePins.find((p) => p.id === selectedPinId) ?? safePins[0];

  function handleWorkflowAction(wf: WorkflowDef) {
    if (wf.loginTarget && !session?.user) {
      openLogin(wf.loginTarget);
    }
  }

  return (
    <section
      id="panduan"
      aria-labelledby="empat-pilar-heading"
      className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Header Section */}
      <ScrollReveal className="border-b border-[#D1DDD9] pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#1D5C53]">Alur kerja terintegrasi</p>
          <h2 id="empat-pilar-heading" className="section-title mt-1.5 text-[#1B2A28]">
            Empat alur mudah dari rumah warga hingga TPS terdekat
          </h2>
        </div>
      </ScrollReveal>

      {/* Mobile Horizontal Swipe Card Carousel (< 1024px) */}
      <div
        className="mt-6 space-y-3.5 lg:hidden"
        onTouchStart={() => setMobileTouched(true)}
      >
        {/* Tab Pills 01–04 Pas 1 Layar Penuh (Tanpa Scroll Horizontal) */}
        <div
          role="tablist"
          aria-label="Pilih alur kerja GeoSirkul"
          className="grid grid-cols-4 gap-1.5"
        >
          {WORKFLOWS.map((wf, idx) => {
            const active = idx === stageIdx;
            const mobileTabLabel =
              wf.id === "gis"
                ? "Peta"
                : wf.id === "kapasitas"
                  ? "TPS"
                  : wf.id === "lapor"
                    ? "Lapor"
                    : "AI";
            return (
              <button
                key={wf.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMobileTouched(true);
                  setStageIdx(idx);
                }}
                className={`inline-flex min-h-[40px] min-w-0 items-center justify-center gap-1 rounded-xl border px-1.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition-colors duration-200 ${
                  active
                    ? "border-[#1D5C53] bg-[#1D5C53] text-white shadow-xs"
                    : "border-[#D1DDD9] bg-white text-[#1B2A28] hover:border-[#1D5C53]/50"
                }`}
              >
                <span className={`font-mono ${active ? "text-[#FEF3C7]" : "text-[#1D5C53]"}`}>
                  {wf.code}
                </span>
                <span className="truncate">{mobileTabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Swipeable Cards */}
        <div
          ref={mobileCarouselRef}
          onScroll={handleMobileScroll}
          className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {WORKFLOWS.map((wf, idx) => {
            const Icon = wf.icon;
            const mobileTitle =
              wf.id === "gis"
                ? "Peta GIS & TPS"
                : wf.id === "kapasitas"
                  ? "Cek TPS Aman"
                  : wf.id === "lapor"
                    ? "Lapor Sampah Liar"
                    : "AI Daur Ulang";
            const audienceBadge = wf.loginTarget ? "Perlu Masuk" : "Semua Warga";
            return (
              <article
                key={wf.id}
                className="w-full shrink-0 snap-center overflow-hidden rounded-2xl border border-[#D1DDD9] bg-white shadow-sm"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E6F2EF]">
                  <Image
                    src={wf.imageSrc}
                    alt={wf.imageAlt}
                    fill
                    sizes="100vw"
                    className="object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/60 bg-[#1B2A28]/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    <span className="font-mono text-[#FBBF24]">{wf.code}</span>
                    <span>·</span>
                    <span>{audienceBadge}</span>
                  </div>
                  {!isPaused && idx === stageIdx && (
                    <motion.div
                      key={`mobile-progress-${stageIdx}`}
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 5, ease: "linear" }}
                      style={{ transformOrigin: "left center" }}
                      className="absolute right-0 bottom-0 left-0 h-[3px] bg-[#D97706]"
                    />
                  )}
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="truncate text-base font-extrabold text-[#1B2A28]">
                      {mobileTitle}
                    </h3>
                  </div>

                  <p className="text-xs leading-relaxed text-[#4B5E5B]">
                    {wf.summary}
                  </p>

                  <ol className="space-y-1.5 rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-3">
                    {wf.flowSteps.map((stepText, stepIdx) => (
                      <li key={stepText} className="flex items-start gap-2 text-xs text-[#1B2A28]">
                        <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1D5C53] font-mono text-[10px] font-bold text-white">
                          {stepIdx + 1}
                        </span>
                        <span className="font-medium leading-snug">{stepText}</span>
                      </li>
                    ))}
                  </ol>

                  {wf.ctaHref ? (
                    <Link
                      href={`${wf.ctaHref}?tab=tps&tps=${encodeURIComponent(activePin.code)}`}
                      className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-bold text-[#1B2A28] hover:bg-[#F59E0B]"
                    >
                      <span>{wf.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  ) : session?.user ? (
                    <Link
                      href={wf.loginTarget ?? "/dashboard"}
                      className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-bold text-[#1B2A28] hover:bg-[#F59E0B]"
                    >
                      <span>{wf.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleWorkflowAction(wf)}
                      className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-bold text-[#1B2A28] hover:bg-[#F59E0B]"
                    >
                      <span>{wf.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-[#4B5E5B]">
                    <span className="truncate">
                      {wf.sourceName} ({wf.sourceYear})
                    </span>
                    <span className="shrink-0 font-mono tabular-nums">
                      Geser · {wf.code}/04
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Desktop Asymmetric Vertical Domino (Kiri, Klik-Only) + Preloaded Crossfade Stage (Kanan) */}
      <div className="mt-8 hidden gap-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* Kolom Kiri: Vertical Domino — Melebar ke Atas & Bawah saat Diklik, Tanpa Scroll Internal */}
        <div className="flex min-w-0 flex-col divide-y divide-[#D1DDD9] border-y border-[#D1DDD9] lg:col-span-6 lg:h-[528px]">
          {WORKFLOWS.map((wf, idx) => {
            const Icon = wf.icon;
            const isExpanded = expandedIdx === idx;
            const isCompressed = expandedIdx !== null && !isExpanded;
            const heightClass =
              expandedIdx === null
                ? "lg:h-1/4"
                : isExpanded
                  ? "lg:h-[67%]"
                  : "lg:h-[11%]";

            return (
              <div
                key={wf.id}
                className={`overflow-hidden transition-[height,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${heightClass} ${
                  isExpanded
                    ? "rounded-xl bg-[#1D5C53] text-white shadow-sm"
                    : "bg-transparent text-[#1B2A28] hover:bg-[#E6F2EF]/45"
                }`}
              >
                <div
                  className={`flex h-full flex-col justify-between ${
                    isExpanded
                      ? "px-5 py-4 sm:px-6"
                      : isCompressed
                        ? "px-3 py-1"
                        : "px-3 py-2"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleRow(idx)}
                    aria-expanded={isExpanded}
                    className={`group flex min-h-[44px] w-full items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5C53] ${
                      isExpanded ? "shrink-0" : "flex-1"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        className={`font-mono text-sm font-bold tabular-nums transition-colors duration-200 ${
                          isExpanded ? "text-[#FEF3C7]" : "text-[#1D5C53]"
                        }`}
                      >
                        {wf.code}
                      </span>
                      <span
                        className={`flex shrink-0 items-center justify-center rounded-lg transition-colors duration-200 ${
                          isCompressed ? "h-7 w-7" : "h-9 w-9"
                        } ${
                          isExpanded
                            ? "bg-white/15 text-white"
                            : "bg-[#E6F2EF] text-[#1D5C53] group-hover:bg-[#1D5C53] group-hover:text-white"
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3
                          className={`font-bold leading-snug break-words transition-colors duration-200 ${
                            isExpanded
                              ? "text-base text-white sm:text-lg"
                              : isCompressed
                                ? "text-sm text-[#1B2A28] lg:truncate"
                                : "text-base text-[#1B2A28]"
                          }`}
                        >
                          {isCompressed ? wf.shortTitle : wf.title}
                        </h3>
                        {!isCompressed && (
                          <p
                            className={`text-xs transition-colors duration-200 ${
                              isExpanded ? "text-[#E6F2EF]" : "text-[#4B5E5B]"
                            }`}
                          >
                            {wf.audience}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors duration-200 ${
                        isExpanded
                          ? "bg-white/15 text-[#FEF3C7]"
                          : "text-[#4B5E5B] group-hover:text-[#1D5C53]"
                      }`}
                    >
                      {isExpanded ? (
                        <X className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="mt-2.5 flex flex-1 flex-col justify-between">
                      <div className="space-y-2.5">
                        <p className="text-[13px] leading-relaxed text-[#E6F2EF] sm:text-sm">
                          {wf.summary}
                        </p>

                        {/* 3 Tahap Alur Ringkas */}
                        <ol className="grid gap-2 border-t border-white/15 pt-2.5 sm:grid-cols-3">
                          {wf.flowSteps.map((stepText, stepIdx) => (
                            <li key={stepText} className="min-w-0">
                              <span className="font-mono text-[11px] font-bold tabular-nums text-[#FEF3C7]">
                                Tahap {stepIdx + 1}
                              </span>
                              <p className="mt-0.5 text-xs font-medium leading-snug text-white">
                                {stepText}
                              </p>
                            </li>
                          ))}
                        </ol>

                        {wf.adminOnlyNote && (
                          <p className="flex items-center gap-1.5 text-xs font-medium text-[#FEF3C7]">
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{wf.adminOnlyNote}</span>
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        {wf.ctaHref ? (
                          <Link
                            href={`${wf.ctaHref}?tab=tps&tps=${encodeURIComponent(activePin.code)}`}
                            className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-sm font-bold text-[#1B2A28] hover:bg-[#F59E0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                          >
                            <span>{wf.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </Link>
                        ) : session?.user ? (
                          <Link
                            href={wf.loginTarget ?? "/dashboard"}
                            className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-sm font-bold text-[#1B2A28] hover:bg-[#F59E0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                          >
                            <span>{wf.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleWorkflowAction(wf)}
                            className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-sm font-bold text-[#1B2A28] hover:bg-[#F59E0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                          >
                            <span>{wf.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </button>
                        )}

                        {wf.id === "gis" &&
                          typeof sarimuktiRit2025 === "number" &&
                          sarimuktiRit2025 > 0 && (
                            <span className="font-mono text-[11px] tabular-nums text-[#E6F2EF]">
                              Data TPA 2025: {sarimuktiRit2025.toLocaleString("id-ID")} ritasi
                            </span>
                          )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Kolom Kanan: Panggung Visual Crossfade GPU (Auto-rotate 5 detik, jeda saat interaksi) */}
        <div
          className="min-w-0 lg:col-span-6"
          onMouseEnter={() => setIsStageHovered(true)}
          onMouseLeave={() => setIsStageHovered(false)}
        >
          <figure className="space-y-3">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#E6F2EF]">
              {WORKFLOWS.map((wf, idx) => {
                const isCurrent = idx === stageIdx;
                return (
                  <motion.div
                    key={wf.id}
                    initial={false}
                    animate={{
                      opacity: isCurrent ? 1 : 0,
                      scale: prefersReduced ? 1 : isCurrent ? 1 : 1.025,
                    }}
                    transition={{ duration: 0.36, ease: EASE_STANDARD }}
                    style={{ zIndex: isCurrent ? 1 : 0 }}
                    className={`absolute inset-0 ${isCurrent ? "pointer-events-auto" : "pointer-events-none"}`}
                  >
                    <Image
                      src={wf.imageSrc}
                      alt={wf.imageAlt}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </motion.div>
                );
              })}

              {/* Interaksi Pin Khusus Alur 01 (Peta GIS) + Bar Teks Seragam 1 Baris */}
              <AnimatePresence initial={false}>
                {activeWorkflow.id === "gis" && (
                  <motion.div
                    key="stage-gis-pins"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.24, ease: EASE_STANDARD }}
                    className="pointer-events-none absolute inset-0 z-10"
                  >
                    {safePins.map((pin) => {
                      const isSelected = pin.id === activePin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => setSelectedPinId(pin.id)}
                          style={{ left: pin.x, top: pin.y }}
                          aria-label={`Pilih ${pin.name} (${pin.status} ${pin.pct}%)`}
                          aria-pressed={isSelected}
                          className="pointer-events-auto absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5C53]"
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="workflow-gis-pin"
                              className="absolute h-8 w-8 rounded-md"
                              style={{ backgroundColor: pin.color, opacity: 0.3 }}
                              transition={{ duration: 0.22, ease: EASE_STANDARD }}
                            />
                          )}
                          <span
                            className="relative flex h-4 w-4 items-center justify-center rounded-[4px] border-2 border-white shadow-sm"
                            style={{ backgroundColor: pin.color }}
                          />
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bar Teks Seragam 1 Baris untuk Keempat Gambar */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`stage-caption-${activeWorkflow.id}`}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.22, ease: EASE_STANDARD }}
                  className="absolute right-3 bottom-3.5 left-3 z-20 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-md border border-[#D1DDD9] bg-white/95 px-3.5 py-2 text-xs shadow-sm"
                >
                  <span className="flex min-w-0 items-center gap-1.5 font-bold text-[#1B2A28]">
                    <activeWorkflow.icon
                      className="h-3.5 w-3.5 shrink-0 text-[#1D5C53]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{activeWorkflow.captionTitle}</span>
                  </span>
                  <span className="text-[11px] font-medium text-[#4B5E5B]">
                    {activeWorkflow.captionHint}
                  </span>
                </motion.div>
              </AnimatePresence>

              {/* Progress Bar Halus 5 Detik (Terlihat Berjalan saat Auto-Rotate Aktif) */}
              {!isPaused && (
                <motion.div
                  key={`progress-${stageIdx}`}
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 5, ease: "linear" }}
                  style={{ transformOrigin: "left center" }}
                  className="absolute right-0 bottom-0 left-0 z-20 h-[3px] bg-[#D97706]"
                />
              )}
            </div>

            <figcaption className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5E5B]">
              <span>
                {activeWorkflow.sourceName} ({activeWorkflow.sourceYear})
              </span>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1" role="group" aria-label="Pilih pratinjau alur">
                  {WORKFLOWS.map((wf, idx) => (
                    <button
                      key={wf.id}
                      type="button"
                      onClick={() => setStageIdx(idx)}
                      aria-label={`Tampilkan gambar ${wf.code} ${wf.shortTitle}`}
                      aria-current={idx === stageIdx ? "true" : undefined}
                      className={`h-1.5 rounded-[2px] transition-[width,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5C53] ${
                        idx === stageIdx
                          ? "w-5 bg-[#1D5C53]"
                          : "w-2 bg-[#D1DDD9] hover:bg-[#1D5C53]/50"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono tabular-nums">Alur {activeWorkflow.code}/04</span>
              </div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
