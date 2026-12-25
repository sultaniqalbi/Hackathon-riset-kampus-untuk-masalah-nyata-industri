"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  FlaskConical,
  MapPin,
  Truck,
  Video,
} from "lucide-react";
import { EASE_STANDARD } from "@/components/motion/Primitives";

export interface CctvFeedPreset {
  id: string;
  camCode: string;
  locationName: string;
  areaLabel: string;
  imageSrc: string;
  fillPercent: number;
  status: "KRITIS" | "WASPADA" | "AMAN";
  yoloDetections: Array<{
    label: string;
    confidence: string;
    top: string;
    left: string;
    width: string;
    height: string;
    tone: "danger" | "warn" | "safe";
  }>;
  alertTitle: string;
  alertBody: string;
  redirectTps: string;
  redirectDistance: string;
  tpaAction: string;
}

const CAMERA_FEEDS: CctvFeedPreset[] = [
  {
    id: "cam-01",
    camCode: "CAM-01 · TPS PASAR SEDERHANA",
    locationName: "TPS Pasar Sederhana (TU004)",
    areaLabel: "Kec. Sukajadi · Bak Utama",
    imageSrc: "/images/step-02-tps.jpg",
    fillPercent: 93,
    status: "KRITIS",
    yoloDetections: [
      {
        label: "tumpukan_penuh 0.96",
        confidence: "96%",
        top: "38%",
        left: "12%",
        width: "52%",
        height: "48%",
        tone: "danger",
      },
      {
        label: "residu_meluber 0.91",
        confidence: "91%",
        top: "52%",
        left: "56%",
        width: "34%",
        height: "36%",
        tone: "warn",
      },
    ],
    alertTitle: "Peringatan Penuh (93%) — Alihkan Setoran & Jemput Segera",
    alertBody:
      "YOLOv8 mendeteksi bak utama hampir penuh. Setoran baru disarankan dialihkan otomatis dan sinyal penjemputan dikirim ke armada TPA.",
    redirectTps: "TPS 3R Dago (48% terisi · Aman)",
    redirectDistance: "2,4 km via Jl. Cipaganti",
    tpaAction: "Peringatan jemput terkirim ke Armada & Posko TPA Sarimukti",
  },
  {
    id: "cam-02",
    camCode: "CAM-02 · TPS CICADAS",
    locationName: "TPS Cicadas (TU001)",
    areaLabel: "Kec. Cibeunying Kidul · Area Bongkar",
    imageSrc: "/images/about-tps3r-sorting.jpg",
    fillPercent: 82,
    status: "WASPADA",
    yoloDetections: [
      {
        label: "plastik_pet 0.94",
        confidence: "94%",
        top: "46%",
        left: "8%",
        width: "42%",
        height: "42%",
        tone: "warn",
      },
      {
        label: "organik_pasar 0.89",
        confidence: "89%",
        top: "50%",
        left: "52%",
        width: "40%",
        height: "38%",
        tone: "safe",
      },
    ],
    alertTitle: "Peringatan Waspada (82%) — Siapkan Pengalihan",
    alertBody:
      "Volume bak mendekati ambang 90%. Petugas disarankan mengarahkan gerobak tambahan ke TPS sekitar yang masih longgar.",
    redirectTps: "TPS 3R Batununggal (51% terisi · Aman)",
    redirectDistance: "3,1 km via Jl. Ibrahim Adjie",
    tpaAction: "Jadwal angkut prioritas slot 07:30 WIB ke TPA Sarimukti",
  },
  {
    id: "cam-03",
    camCode: "CAM-03 · TPS 3R DAGO",
    locationName: "TPS 3R Dago (TU002)",
    areaLabel: "Kec. Coblong · Area Pemilahan",
    imageSrc: "/images/step-01-pilah.jpg",
    fillPercent: 48,
    status: "AMAN",
    yoloDetections: [
      {
        label: "zona_pilah_aman 0.95",
        confidence: "95%",
        top: "44%",
        left: "16%",
        width: "56%",
        height: "44%",
        tone: "safe",
      },
    ],
    alertTitle: "Kondisi Aman (48%) — Siap Terima Limpahan Setoran",
    alertBody:
      "Kapasitas bak masih tersedia 52%. Sistem menandai TPS ini sebagai tujuan rekomendasi pengalihan dari TPS sekitar yang penuh.",
    redirectTps: "Tidak perlu pengalihan (kapasitas longgar)",
    redirectDistance: "Siap menampung limpahan dari Sukajadi / Coblong",
    tpaAction: "Angkut rutin terjadwal (tidak mendesak)",
  },
  {
    id: "cam-04",
    camCode: "CAM-04 · GERBANG TPA SARIMUKTI",
    locationName: "TPA Regional Sarimukti",
    areaLabel: "Kec. Cipatat · Gerbang Timbang",
    imageSrc: "/images/step-03-truk.jpg",
    fillPercent: 75,
    status: "WASPADA",
    yoloDetections: [
      {
        label: "armada_antre 0.93",
        confidence: "93%",
        top: "35%",
        left: "20%",
        width: "58%",
        height: "50%",
        tone: "warn",
      },
    ],
    alertTitle: "Pantauan Antrean TPA — 3 / 4 Truk per Slot",
    alertBody:
      "YOLOv8 memantau kepadatan gerbang timbang 24 jam agar kuota 4 truk/slot tetap terjaga dan tidak memicu antrean panjang.",
    redirectTps: "Prioritaskan penjemputan dari TPS status Kritis (>=90%)",
    redirectDistance: "Koridor Padalarang · Rute landai 3,8%",
    tpaAction: "Slot berikutnya terbuka dalam 18 menit",
  },
];

const TONE_CLASSES = {
  danger: {
    border: "border-[#B91C1C]",
    bg: "bg-[#B91C1C]/15",
    tag: "bg-[#B91C1C] text-white",
  },
  warn: {
    border: "border-[#D97706]",
    bg: "bg-[#D97706]/15",
    tag: "bg-[#D97706] text-[#1B2A28]",
  },
  safe: {
    border: "border-[#1D5C53]",
    bg: "bg-[#1D5C53]/15",
    tag: "bg-[#1D5C53] text-white",
  },
} as const;

export function CctvYoloMonitor({
  showPortalLinks = false,
}: {
  showPortalLinks?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState(CAMERA_FEEDS[0].id);
  const [clockWib, setClockWib] = useState("23:30:00");

  useEffect(() => {
    const updateClock = () => {
      setClockWib(
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date())
      );
    };
    updateClock();
    const t = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(t);
  }, []);

  const activeFeed = CAMERA_FEEDS.find((f) => f.id === selectedId) ?? CAMERA_FEEDS[0];
  const isCritical = activeFeed.status === "KRITIS";
  const isWarn = activeFeed.status === "WASPADA";

  return (
    <div className="space-y-6">
      {/* Header + Label Transparansi Simulasi Konsep TKT 5-6 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#1D5C53]">
            Pemantauan CCTV 24 Jam · YOLOv8 Object Detection
          </p>
          <h3 className="text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
            Deteksi Kepenuhan Otomatis &amp; Pengalihan TPS
          </h3>
        </div>

        <span className="inline-flex self-start items-center gap-1.5 rounded-md border border-[#D97706]/40 bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold text-[#B45309] sm:self-auto">
          <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Data Simulasi · Konsep Roadmap TKT 5–6</span>
        </span>
      </div>

      {/* Selector Kamera TPS / TPA */}
      <div
        role="tablist"
        aria-label="Pilih kamera CCTV TPS atau TPA"
        className="flex flex-wrap gap-2"
      >
        {CAMERA_FEEDS.map((cam) => {
          const active = cam.id === activeFeed.id;
          return (
            <button
              key={cam.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(cam.id)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3.5 text-xs font-bold transition-colors ${
                active
                  ? "border-[#1D5C53] bg-[#1D5C53] text-white"
                  : "border-[#D1DDD9] bg-white text-[#1B2A28] hover:border-[#1D5C53] hover:bg-[#E6F2EF]"
              }`}
            >
              <Video className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{cam.locationName}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                  active
                    ? "bg-white/20 text-white"
                    : cam.status === "KRITIS"
                      ? "bg-[#FEE2E2] text-[#B91C1C]"
                      : cam.status === "WASPADA"
                        ? "bg-[#FEF3C7] text-[#B45309]"
                        : "bg-[#E6F2EF] text-[#1D5C53]"
                }`}
              >
                {cam.fillPercent}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid Utama: Kiri Monitor CCTV YOLOv8, Kanan Peringatan & Rekomendasi Otomatis */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Kiri: Monitor CCTV 24 Jam */}
        <div className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#0E2B26] lg:col-span-7">
          {/* Bar Info Kamera */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-4 py-2.5 text-xs text-white">
            <div className="flex items-center gap-2 font-mono font-bold">
              <span className="relative flex h-2.5 w-2.5">
                {!prefersReduced && (
                  <span className="live-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#D97706]" />
                )}
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#D97706]" />
              </span>
              <span>{activeFeed.camCode}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] text-[#E6F2EF] tabular-nums">
              <span>REC 24J</span>
              <span>{clockWib} WIB</span>
            </div>
          </div>

          {/* Feed Kamera + Bounding Box YOLOv8 */}
          <div className="relative aspect-[4/3] overflow-hidden bg-[#0E2B26] sm:aspect-[16/10]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFeed.id}
                initial={prefersReduced ? false : { opacity: 0.7 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0.7 }}
                transition={{ duration: 0.2 }}
                className="relative h-full w-full"
              >
                <Image
                  src={activeFeed.imageSrc}
                  alt={`Simulasi pantauan CCTV YOLOv8 ${activeFeed.locationName}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 720px"
                  className="object-cover brightness-90"
                />

                {/* Garis Scan YOLOv8 */}
                {!prefersReduced && (
                  <div
                    key={`scan-${activeFeed.id}`}
                    className="ai-scan-line pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-[#D97706] shadow-[0_0_12px_2px_rgba(217,119,6,0.75)]"
                  />
                )}

                {/* Bounding Box Deteksi YOLOv8 */}
                {activeFeed.yoloDetections.map((box, i) => {
                  const tone = TONE_CLASSES[box.tone];
                  return (
                    <motion.div
                      key={box.label}
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25, delay: 0.1 + i * 0.08, ease: EASE_STANDARD }}
                      style={{
                        top: box.top,
                        left: box.left,
                        width: box.width,
                        height: box.height,
                      }}
                      className={`absolute rounded-md border-2 ${tone.border} ${tone.bg}`}
                    >
                      <span
                        className={`inline-block max-w-full truncate px-1.5 py-0.5 font-mono text-[8px] font-bold sm:text-[10px] ${tone.tag}`}
                      >
                        YOLOv8 · {box.label}
                      </span>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bar Kepenuhan Bawah Monitor */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-[#0E2B26] px-4 py-3 text-xs text-white">
            <div className="flex items-center gap-2 text-[#E6F2EF]">
              <Camera className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              <span>{activeFeed.areaLabel}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-[#E6F2EF]">Estimasi Bak:</span>
              <div className="h-2 w-28 overflow-hidden rounded-sm bg-white/15">
                <div
                  className="h-full transition-[width] duration-300"
                  style={{
                    width: `${activeFeed.fillPercent}%`,
                    backgroundColor: isCritical ? "#B91C1C" : isWarn ? "#D97706" : "#1D5C53",
                  }}
                />
              </div>
              <span className="font-mono font-extrabold tabular-nums">
                {activeFeed.fillPercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Kanan: Peringatan Otomatis, Pengalihan TPS, & Sinyal Jemput TPA */}
        <div className="space-y-4 lg:col-span-5">
          {/* Status Peringatan Utama */}
          <div
            className={`rounded-xl border p-5 ${
              isCritical
                ? "border-[#B91C1C]/40 bg-[#FEE2E2]/60"
                : isWarn
                  ? "border-[#D97706]/40 bg-[#FEF3C7]/70"
                  : "border-[#1D5C53]/30 bg-[#E6F2EF]/70"
            }`}
          >
            <div className="flex items-start gap-3">
              {isCritical ? (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
              ) : isWarn ? (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
              )}
              <div className="space-y-1">
                <p
                  className={`text-sm font-extrabold ${
                    isCritical
                      ? "text-[#B91C1C]"
                      : isWarn
                        ? "text-[#B45309]"
                        : "text-[#1D5C53]"
                  }`}
                >
                  {activeFeed.alertTitle}
                </p>
                <p className="text-xs leading-relaxed text-[#1B2A28]">{activeFeed.alertBody}</p>
              </div>
            </div>
          </div>

          {/* Rincian Pengalihan & Penjemputan TPA (Tanpa Grid Kotak Berulang) */}
          <dl className="divide-y divide-[#D1DDD9] rounded-xl border border-[#D1DDD9] bg-white">
            <div className="flex items-start gap-3 p-4">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-[#4B5E5B]">
                  Saran Pengalihan Setoran
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-[#1B2A28]">
                  {activeFeed.redirectTps}
                </dd>
                <p className="text-xs text-[#4B5E5B]">{activeFeed.redirectDistance}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-[#4B5E5B]">
                  Peringatan Penjemputan TPA
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-[#1B2A28]">
                  {activeFeed.tpaAction}
                </dd>
                <p className="text-xs text-[#4B5E5B]">
                  Akses pemantauan khusus Admin TPS, Pengelola TPA &amp; DLH (bukan publik warga).
                </p>
              </div>
            </div>
          </dl>

          {showPortalLinks && (
            <div className="flex flex-wrap gap-3">
              <Link
                href="/peta?tab=truk"
                className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D97706] px-4 text-xs font-bold text-[#1B2A28] hover:bg-[#C76C06]"
              >
                <span>Buka Peta &amp; Rute Truk</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/input-data"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1D5C53] bg-white px-4 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
              >
                <span>Ke Input Setoran TPS</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
