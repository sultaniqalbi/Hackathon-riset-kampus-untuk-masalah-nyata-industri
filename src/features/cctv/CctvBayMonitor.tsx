"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Role } from "@prisma/client";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Phone,
  QrCode,
  Search,
  Video,
} from "lucide-react";
import type { NearestSafeTpsMatch } from "@/lib/geo/bandung-math";

export interface CctvCameraRow {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  currentVolumeKg: number;
  maxCapacityKg: number;
  percent: number;
  status: "AMAN" | "WASPADA" | "KRITIS";
  nearestSafe: NearestSafeTpsMatch[];
}

type TestMode = "REAL" | "AMAN" | "WASPADA" | "KRITIS";

const LEVEL_META = {
  AMAN: {
    imageSrc: "/images/cctv-aman.jpg",
    imageAlt: "Simulasi tampilan CCTV bak TPS dengan tumpukan sampah rendah di area garis hijau",
    label: "Aman",
    displayPctFallback: 32,
    badgeClass: "bg-[#E6F2EF] text-[#1D5C53]",
    panelClass: "border-[#1D5C53]/30 bg-[#E6F2EF]/60",
    barColor: "#16A34A",
    headline: "Kapasitas TPS Aman — Belum Perlu Penjemputan",
    desc: "Tumpukan sampah berada di bawah garis hijau. Operasional TPS berjalan normal.",
  },
  WASPADA: {
    imageSrc: "/images/cctv-waspada.jpg",
    imageAlt: "Simulasi tampilan CCTV bak TPS dengan tumpukan sampah sedang di area garis kuning",
    label: "Waspada",
    displayPctFallback: 78,
    badgeClass: "bg-[#FEF3C7] text-[#B45309]",
    panelClass: "border-[#D97706]/40 bg-[#FEF3C7]/60",
    barColor: "#D97706",
    headline: "Peringatan Waspada — Siapkan Penjemputan",
    desc: "Tumpukan sampah sudah melewati garis kuning. Koordinasikan jadwal armada sebelum mencapai batas merah.",
  },
  KRITIS: {
    imageSrc: "/images/cctv-kritis.jpg",
    imageAlt: "Simulasi tampilan CCTV bak TPS dengan tumpukan sampah tinggi melewati garis merah",
    label: "Kritis / Penuh",
    displayPctFallback: 94,
    badgeClass: "bg-[#FEE2E2] text-[#B91C1C]",
    panelClass: "border-[#B91C1C]/45 bg-[#FEF2F2]",
    barColor: "#B91C1C",
    headline: "Bahaya Penuh — Hubungi Supir / TPA Segera",
    desc: "Tumpukan sampah telah mencapai garis merah. Segera alihkan setoran masuk ke TPS aman terdekat dan hubungi armada untuk penjemputan.",
  },
} as const;

export function CctvBayMonitor({
  cameras,
  role,
}: {
  cameras: CctvCameraRow[];
  role: Role;
}) {
  const isAdminTps = role === Role.ADMIN_TPS;
  const isSuperAdmin = role === Role.SUPER_ADMIN;

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(cameras[0]?.id ?? "");
  const [testMode, setTestMode] = useState<TestMode>("REAL");
  const [clockText, setClockText] = useState("");

  useEffect(() => {
    const updateClock = () => {
      setClockText(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: "Asia/Jakarta",
        }) + " WIB"
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredCameras = useMemo(() => {
    if (isAdminTps) return cameras;
    const q = search.trim().toLowerCase();
    if (!q) return cameras;
    return cameras.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.kecamatan.toLowerCase().includes(q)
    );
  }, [cameras, isAdminTps, search]);

  const activeCamera =
    cameras.find((c) => c.id === selectedId) ?? filteredCameras[0] ?? cameras[0] ?? null;

  if (!activeCamera) {
    return (
      <section className="rounded-xl border border-[#D1DDD9] bg-white p-8 text-center">
        <Video className="mx-auto h-8 w-8 text-[#4B5E5B]" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-extrabold text-[#1B2A28]">
          Kamera CCTV Belum Terhubung ke Akun Ini
        </h1>
        <p className="mt-1 text-sm text-[#4B5E5B]">
          Hubungi Super Admin untuk menugaskan lokasi TPS pada akun Anda.
        </p>
      </section>
    );
  }

  const effectiveStatus = testMode === "REAL" ? activeCamera.status : testMode;
  const meta = LEVEL_META[effectiveStatus];
  const effectivePct =
    testMode === "REAL" ? activeCamera.percent : meta.displayPctFallback;

  const waPickupText = encodeURIComponent(
    `Halo Armada / TPA Sarimukti, mohon penjemputan segera untuk ${activeCamera.code} (${activeCamera.name}) — kapasitas saat ini ${effectivePct}% (${effectiveStatus}).`
  );

  return (
    <section className="space-y-6">
      {/* Header + Selector (Admin TPS terkunci 1 kamera; Pemantau DLH & Super Admin bisa pilih semua) */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#1D5C53]">
            {isAdminTps
              ? "Kamera CCTV Khusus TPS Anda"
              : "Pemantauan CCTV Seluruh TPS & TPA"}
          </p>
          <h1 className="section-title mt-1 text-[#1B2A28]">
            {activeCamera.code} — {activeCamera.name}
          </h1>
          <p className="mt-1 text-sm text-[#4B5E5B]">
            Gambar bak TPS dan garis batas Hijau/Kuning/Merah otomatis mengikuti persentase
            kapasitas aktual di database.
          </p>
        </div>

        {/* Tombol Uji Khusus Super Admin */}
        {isSuperAdmin && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-1">
            {(
              [
                { key: "REAL", label: "Data Asli DB" },
                { key: "AMAN", label: "Uji Aman" },
                { key: "WASPADA", label: "Uji Waspada" },
                { key: "KRITIS", label: "Uji Kritis" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTestMode(opt.key)}
                className={`min-h-[36px] rounded-md px-2.5 text-xs font-bold transition-colors ${
                  testMode === opt.key
                    ? "bg-[#1D5C53] text-white"
                    : "text-[#4B5E5B] hover:bg-[#E6F2EF] hover:text-[#1D5C53]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filter & Pilih Kamera Khusus Pemantau DLH / TPA / Super Admin */}
      {!isAdminTps && (
        <div className="grid gap-3 rounded-xl border border-[#D1DDD9] bg-white p-4 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]"
              aria-hidden="true"
            />
            <label htmlFor="cctv-search" className="sr-only">
              Cari TPS atau kecamatan
            </label>
            <input
              id="cctv-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, nama TPS, atau kecamatan..."
              className="min-h-[44px] w-full rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] pr-3 pl-9 text-sm text-[#1B2A28] focus:border-[#1D5C53] focus:bg-white"
            />
          </div>

          <div className="sm:col-span-7">
            <label htmlFor="cctv-select" className="sr-only">
              Pilih kamera TPS
            </label>
            <select
              id="cctv-select"
              value={activeCamera.id}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setTestMode("REAL");
              }}
              className="min-h-[44px] w-full rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3 text-sm font-semibold text-[#1B2A28] focus:border-[#1D5C53] focus:bg-white"
            >
              {filteredCameras.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name} ({c.status} · {c.percent}%)
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Grid Monitor CCTV + Panel Peringatan & Aksi */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monitor Bak TPS + 3 Garis Batas Presisi (Hijau / Kuning / Merah) */}
        <div className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#0E2B26] shadow-sm lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-white">
            <span className="inline-flex min-w-0 items-center gap-2 font-mono font-bold">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="live-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#EA580C]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#D97706]" />
              </span>
              <span className="min-w-0 truncate">
                CAM · {activeCamera.code} {activeCamera.name.toUpperCase()}
              </span>
            </span>
            <span className="font-mono text-[11px] text-[#E6F2EF] tabular-nums">
              {testMode === "REAL" ? "MODE DB REAL" : `SIMULASI ${testMode}`} · {clockText}
            </span>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E6F2EF] sm:aspect-[16/9]">
            <Image
              key={meta.imageSrc}
              src={meta.imageSrc}
              alt={meta.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />

            {/* Bingkai Batas Kotak Bak + 3 Garis Batas (Sesuai Sketsa Tangan) */}
            <div className="pointer-events-none absolute inset-2.5 rounded-sm border-2 border-[#1B2A28]/70 sm:inset-6">
              {/* Garis Merah — Bahaya / Kritis (>= 90%) */}
              <div
                style={{ top: "22%" }}
                className="absolute right-0 left-0 border-t-[3px] border-dashed border-[#B91C1C]"
              >
                <span className="absolute -top-3 right-1.5 rounded-sm bg-[#B91C1C] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white sm:-top-3.5 sm:right-2 sm:text-[10px]">
                  Bahaya 90%
                </span>
              </div>

              {/* Garis Kuning — Waspada (70–89%) */}
              <div
                style={{ top: "48%" }}
                className="absolute right-0 left-0 border-t-[3px] border-dashed border-[#D97706]"
              >
                <span className="absolute -top-3 right-1.5 rounded-sm bg-[#D97706] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#1B2A28] sm:-top-3.5 sm:right-2 sm:text-[10px]">
                  Waspada 70%
                </span>
              </div>

              {/* Garis Hijau — Aman (< 70%) */}
              <div
                style={{ top: "74%" }}
                className="absolute right-0 left-0 border-t-[3px] border-dashed border-[#16A34A]"
              >
                <span className="absolute -top-3 right-1.5 rounded-sm bg-[#16A34A] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white sm:-top-3.5 sm:right-2 sm:text-[10px]">
                  Aman &lt;70%
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-white">
            <span className="font-mono text-[#E6F2EF]">
              Kec. {activeCamera.kecamatan} ·{" "}
              {Math.round(activeCamera.currentVolumeKg).toLocaleString("id-ID")} /{" "}
              {Math.round(activeCamera.maxCapacityKg).toLocaleString("id-ID")} kg
            </span>
            <div className="flex items-center gap-2.5">
              <div className="h-2 w-28 overflow-hidden rounded-full bg-white/15">
                <div
                  style={{
                    width: `${Math.min(100, Math.max(4, effectivePct))}%`,
                    backgroundColor: meta.barColor,
                  }}
                  className="h-full transition-[width,background-color] duration-300"
                />
              </div>
              <span className="font-mono font-bold tabular-nums">{effectivePct}%</span>
            </div>
          </div>
        </div>

        {/* Panel Kanan: Notifikasi, Aksi Hubungi Supir/TPA, & Saran Pengalihan */}
        <div className="space-y-4 lg:col-span-4">
          <div className={`space-y-2.5 rounded-xl border p-5 ${meta.panelClass}`}>
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${meta.badgeClass}`}
            >
              {effectiveStatus === "AMAN" ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {meta.label} ({effectivePct}%)
              </span>
            </span>
            <h2 className="text-base font-extrabold text-[#1B2A28]">{meta.headline}</h2>
            <p className="text-xs leading-relaxed text-[#4B5E5B]">{meta.desc}</p>

            {/* Aksi Mendesak Saat Kritis (Merah) */}
            {effectiveStatus === "KRITIS" && (
              <div className="space-y-2 pt-2">
                <a
                  href={`https://wa.me/6280000000000?text=${waPickupText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 text-xs font-bold text-white hover:bg-[#991B1B]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Hubungi Supir / TPA (WhatsApp)</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  href="/histori-truk"
                  className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#1D5C53] bg-white px-4 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  <span>Buka Histori &amp; QR Truk</span>
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-2.5 rounded-xl border border-[#D1DDD9] bg-white p-5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#4B5E5B]">
              Saran Pengalihan TPS Aman Terdekat
            </h3>
            {activeCamera.nearestSafe.length === 0 ? (
              <p className="text-xs text-[#4B5E5B]">
                Belum ada TPS berstatus Aman terdekat yang ditemukan.
              </p>
            ) : (
              <ul className="space-y-2">
                {activeCamera.nearestSafe.map((alt) => (
                  <li
                    key={alt.id}
                    className="flex items-start gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-3 text-xs"
                  >
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5C53]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-bold text-[#1B2A28]">
                        {alt.code} — {alt.name}
                      </p>
                      <p className="text-[#4B5E5B]">
                        {alt.distanceKm} km · sisa ruang {alt.remainingKg.toLocaleString("id-ID")} kg
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
