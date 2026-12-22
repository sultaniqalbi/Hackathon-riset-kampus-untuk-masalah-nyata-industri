"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  Eye,
  EyeOff,
  Truck,
  User,
  QrCode,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { ImageReveal, ScrollReveal, EASE_STANDARD } from "@/components/motion/Primitives";
import { DataSourceTag } from "@/components/ui/DataSourceTag";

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

const ORANGE_ACTION_CLASS =
  "group inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm font-semibold text-[#B45309] underline decoration-[#EA580C]/70 decoration-2 underline-offset-[5px] transition-[transform,color,text-decoration-color] duration-150 hover:text-[#92400E] hover:decoration-[#92400E] active:scale-[0.98]";

const SECONDARY_LINK_CLASS =
  "inline-flex min-h-[44px] items-center rounded-md text-sm font-semibold text-[#1D5C53] underline-offset-4 transition-colors duration-150 hover:text-[#15453E] hover:underline";

const WORKFLOW_STAGES = [
  { key: "jadwal", label: "Jadwal", desc: "Penugasan armada dari TPS" },
  { key: "muat", label: "Muat", desc: "Scan QR statis di titik TPS" },
  { key: "kirim", label: "Kirim", desc: "Otomatis Sedang Perjalanan 30 mnt pasca-scan" },
  { key: "antre", label: "Antre", desc: "Penyesuaian arus masuk TPA Sarimukti" },
  { key: "tiba", label: "Tiba", desc: "Scan QR statis radius 500m di TPA" },
] as const;

export function OperationalPillars({
  pins,
  sarimuktiRit2025,
}: {
  pins: PillarPin[];
  sarimuktiRit2025: number;
}) {
  const prefersReduced = useReducedMotion();
  const { openLogin } = useLoginModal();

  const safePins: PillarPin[] =
    pins.length > 0
      ? pins
      : [
          {
            id: "fallback-1",
            code: "TU001",
            name: "TPS Kota Bandung",
            kecamatan: "Bandung",
            pct: 0,
            status: "Aman",
            color: "#1D5C53",
            x: "54%",
            y: "42%",
          },
        ];

  const [selectedPinId, setSelectedPinId] = useState(safePins[0].id);
  const [showAiOverlay, setShowAiOverlay] = useState(true);
  const [aiScanKey, setAiScanKey] = useState(1);

  const activePin = safePins.find((p) => p.id === selectedPinId) ?? safePins[0];

  function handleToggleAi() {
    setShowAiOverlay((prev) => {
      const next = !prev;
      if (next) setAiScanKey((k) => k + 1);
      return next;
    });
  }

  return (
    <section
      id="empat-pilar"
      aria-labelledby="empat-pilar-heading"
      className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Header Section 12 kolom */}
      <div className="grid gap-4 pb-8 lg:grid-cols-12 lg:items-end lg:gap-8">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[#1D5C53]">Empat pilar operasional</p>
          <h2 id="empat-pilar-heading" className="section-title mt-1.5 text-[#1B2A28]">
            Satu alur kerja dari titik warga hingga TPA
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[#4B5E5B] lg:col-span-5 lg:text-right">
          Setiap modul terpisah rapi agar mudah digunakan oleh warga, petugas lapangan TPS, hingga
          pemantau DLH Kota dan Kabupaten Bandung.
        </p>
      </div>

      {/* Daftar 4 Baris Terbuka dalam <ol> */}
      <ol className="divide-y divide-[#D1DDD9] border-y border-[#D1DDD9]">
        {/* PILAR 01 */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tabular-nums text-[#1D5C53] sm:text-2xl">
                01
              </span>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#1B2A28]">
                Peta GIS &amp; Indikasi Kondisi Sekitar TPS
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#4B5E5B]">
                Zoom progresif dari batas makro 431 kelurahan/desa Kota dan Kabupaten Bandung hingga
                157 titik TPS berkoordinat GPS, kontur elevasi DEM, dan jalur rute jalan OSRM.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                <Link
                  href={`/peta?tab=tps&tps=${encodeURIComponent(activePin.code)}`}
                  className={ORANGE_ACTION_CLASS}
                >
                  <span>Lihat cuplikan peta interaktif</span>
                  <ArrowDown
                    className="h-4 w-4 shrink-0 text-[#EA580C] transition-transform duration-150 group-hover:translate-y-0.5 group-hover:text-[#92400E]"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <div className="space-y-2 lg:col-span-5">
              <div className="relative overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#E6F2EF]">
                <ImageReveal>
                  <Image
                    src="/images/bandung-3d-map.jpg"
                    alt="Visualisasi peta 3D wilayah Bandung Raya dengan titik TPS resmi"
                    width={800}
                    height={500}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </ImageReveal>

                {safePins.map((pin) => {
                  const isSelected = pin.id === activePin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      aria-label={`Pilih ${pin.name} (${pin.status} ${pin.pct}%)`}
                      aria-pressed={isSelected}
                      style={{ left: pin.x, top: pin.y }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-md"
                    >
                      {isSelected && !prefersReduced && (
                        <motion.span
                          layoutId="pillar-gis-pulse"
                          transition={{ duration: 0.2, ease: EASE_STANDARD }}
                          style={{ backgroundColor: pin.color }}
                          className="absolute h-7 w-7 rounded-md opacity-30"
                        />
                      )}
                      <span
                        style={{ backgroundColor: pin.color }}
                        className="relative h-3.5 w-3.5 rounded-sm border-2 border-white shadow-sm"
                      />
                    </button>
                  );
                })}

                <div className="absolute right-3 bottom-3 left-3 rounded-lg border border-[#D1DDD9] bg-white px-3 py-2 text-xs shadow-sm">
                  <div className="split-bar">
                    <span className="truncate font-semibold text-[#1B2A28]">
                      <MapPin className="mr-1 inline h-3.5 w-3.5 text-[#1D5C53]" aria-hidden="true" />
                      {activePin.name}
                    </span>
                    <span
                      style={{ color: activePin.color }}
                      className="font-mono font-semibold tabular-nums"
                    >
                      {activePin.status} ({activePin.pct}%)
                    </span>
                  </div>
                </div>
              </div>
              <DataSourceTag
                source="Koordinat TPS DLH Kota Bandung & envbandung (Ilustrasi Peta 3D)"
                date="2025"
                kind="REAL_OPEN_DATA"
              />
            </div>
          </ScrollReveal>
        </li>

        {/* PILAR 02 */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tabular-nums text-[#1D5C53] sm:text-2xl">
                02
              </span>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#1B2A28]">
                AI Pendeteksi &amp; Rekomendasi Daur Ulang TPS
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#4B5E5B]">
                Foto dokumentasi TPS dan sampah warga dipindai dengan klasifikasi berkode warna:
                Organik, Anorganik Bernilai (Plastik PET/Kardus), dan Residu lengkap dengan estimasi
                nilai olahan berbasis panduan KLHK/Bank Sampah.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleToggleAi}
                  aria-pressed={showAiOverlay}
                  className={ORANGE_ACTION_CLASS}
                >
                  <span>
                    {showAiOverlay ? "Sembunyikan audit foto AI" : "Tampilkan audit foto AI"}
                  </span>
                  {showAiOverlay ? (
                    <EyeOff
                      className="h-4 w-4 shrink-0 text-[#EA580C] transition-colors duration-150 group-hover:text-[#92400E]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Eye
                      className="h-4 w-4 shrink-0 text-[#EA580C] transition-colors duration-150 group-hover:text-[#92400E]"
                      aria-hidden="true"
                    />
                  )}
                </button>
                <Link href="/rekomendasi-ai" className={SECONDARY_LINK_CLASS}>
                  Buka AI Daur Ulang
                </Link>
              </div>
            </div>

            <div className="space-y-2 lg:col-span-5">
              <div className="relative overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#0E2B26]">
                <Image
                  src="/images/about-tps3r-sorting.jpg"
                  alt="Dokumentasi area pemilahan sampah TPS 3R di Bandung"
                  width={800}
                  height={500}
                  className="aspect-[16/10] w-full object-cover"
                />

                {showAiOverlay && (
                  <div key={aiScanKey} className="pointer-events-none absolute inset-0">
                    {!prefersReduced && (
                      <div className="ai-scan-line absolute inset-x-0 top-0 h-0.5 bg-[#F59E0B] shadow-[0_0_12px_2px_rgba(245,158,11,0.75)]" />
                    )}
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25, delay: prefersReduced ? 0 : 0.14 }}
                      className="absolute top-[50%] left-[3%] h-[44%] w-[44%] rounded-md border-2 border-[#D97706] bg-[#B45309]/15"
                    >
                      <span className="inline-block rounded-br-md bg-[#B45309] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                        Plastik PET 94%
                      </span>
                    </motion.div>
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25, delay: prefersReduced ? 0 : 0.21 }}
                      className="absolute top-[54%] right-[3%] h-[34%] w-[46%] rounded-md border-2 border-[#1D5C53] bg-[#1D5C53]/20"
                    >
                      <span className="inline-block rounded-br-md bg-[#1D5C53] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                        Organik 89%
                      </span>
                    </motion.div>
                  </div>
                )}
              </div>
              <DataSourceTag
                source="Foto Lapangan TPS 3R Bandung + Contoh Overlay Klasifikasi"
                date="2026"
                kind="RISET_PRIMER"
              />
            </div>
          </ScrollReveal>
        </li>

        {/* PILAR 03 — Alur Penjadwalan & QR Absensi Truk (Tanpa Live Tracking/Data Sopir Publik) */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tabular-nums text-[#1D5C53] sm:text-2xl">
                03
              </span>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#1B2A28]">
                Penjadwalan &amp; Pencatatan Truk TPS–TPA
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#4B5E5B]">
                Pengaturan arus armada dari TPS menuju TPA Sarimukti memakai QR statis di setiap
                lokasi TPS/TPA dengan validasi GPS radius 500 meter. Data log sopir dan posisi
                armada hanya dapat diakses oleh Admin TPS dan Pemantau DLH.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => openLogin("/histori-truk")}
                  className={ORANGE_ACTION_CLASS}
                >
                  <span>Masuk ke konsol armada petugas</span>
                  <Truck
                    className="h-4 w-4 shrink-0 text-[#EA580C] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#92400E]"
                    aria-hidden="true"
                  />
                </button>
                <Link href="/peta" className={SECONDARY_LINK_CLASS}>
                  Lihat Jalur TPS–TPA di Peta
                </Link>
              </div>
            </div>

            <div className="space-y-2 lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
                <div className="surface-dark bg-[#0E2B26] px-4 py-4 text-white sm:px-5">
                  <div className="split-bar">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#E6F2EF]">
                        KORIDOR TPS → TPA SARIMUKTI
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white">
                        Alur Verifikasi QR Statis &amp; GPS 500m
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#E6F2EF]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Khusus Admin</span>
                    </span>
                  </div>
                </div>

                <div className="space-y-3 p-4">
                  <ol className="grid grid-cols-5 gap-1.5">
                    {WORKFLOW_STAGES.map((st, idx) => (
                      <li
                        key={st.key}
                        className="rounded-md border border-[#D1DDD9] bg-[#F9FBF9] px-1.5 py-2 text-center"
                      >
                        <div className="font-mono text-[10px] font-bold text-[#1D5C53]">
                          0{idx + 1}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] font-bold text-[#1B2A28]">
                          {st.label}
                        </div>
                      </li>
                    ))}
                  </ol>

                  <dl className="grid grid-cols-3 divide-x divide-[#D1DDD9] rounded-md border border-[#D1DDD9] bg-[#F9FBF9] py-2.5 text-center text-[11px]">
                    <div className="px-2">
                      <dt className="text-[#4B5E5B]">Ritasi 2025</dt>
                      <dd className="mt-0.5 font-mono font-bold tabular-nums text-[#1B2A28]">
                        {sarimuktiRit2025.toLocaleString("id-ID")} RIT
                      </dd>
                    </div>
                    <div className="px-2">
                      <dt className="text-[#4B5E5B]">Validasi QR</dt>
                      <dd className="mt-0.5 font-mono font-bold tabular-nums text-[#1D5C53]">
                        Radius ≤500m
                      </dd>
                    </div>
                    <div className="px-2">
                      <dt className="text-[#4B5E5B]">Status Jalan</dt>
                      <dd className="mt-0.5 font-mono font-bold tabular-nums text-[#B45309]">
                        +30 menit
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-center gap-2.5 rounded-md border border-[#1D5C53]/20 bg-[#E6F2EF] px-3 py-2 text-xs text-[#1B2A28]">
                    <QrCode className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                    <span>
                      Sopir scan QR lokasi tanpa akun; histori akumulatif tersimpan di dashboard
                      Admin TPS &amp; DLH.
                    </span>
                  </div>
                </div>
              </div>
              <DataSourceTag
                source="Total Ritasi Sarimukti 2025 — Galura Data Jabar"
                date="2025"
                kind="REAL_OPEN_DATA"
              />
            </div>
          </ScrollReveal>
        </li>

        {/* PILAR 04 */}
        <li className="py-8 lg:py-10">
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-2">
              <span className="font-mono text-xl font-bold tabular-nums text-[#1D5C53] sm:text-2xl">
                04
              </span>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="text-xl font-bold tracking-[-0.02em] text-[#1B2A28]">
                Jadwal Angkut &amp; Pelaporan Sampah Warga
              </h3>
              <p className="max-w-[50ch] text-sm leading-relaxed text-[#4B5E5B]">
                Warga dapat memeriksa kesiapan TPS sekitar, melaporkan tumpukan sampah liar beserta
                foto bukti setelah masuk ke akun (kuota 5 laporan/hari), dan memantau tindak lanjut
                petugas hingga lokasi kembali bersih.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => openLogin("/dashboard")}
                  className={ORANGE_ACTION_CLASS}
                >
                  <span>Masuk ke Akun</span>
                  <User
                    className="h-4 w-4 shrink-0 text-[#EA580C] transition-transform duration-150 group-hover:scale-105 group-hover:text-[#92400E]"
                    aria-hidden="true"
                  />
                </button>
                <Link href="/lapor-sampah" className={SECONDARY_LINK_CLASS}>
                  Kirim Laporan Warga
                </Link>
              </div>
            </div>

            <div className="space-y-2 lg:col-span-5">
              <figure className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
                <ImageReveal>
                  <Image
                    src="/images/hero-bandung-waste.jpg"
                    alt="Dokumentasi operasional pengelolaan sampah dan TPS di wilayah Bandung"
                    width={800}
                    height={500}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </ImageReveal>
                <figcaption className="split-bar border-t border-[#D1DDD9] px-3.5 py-2.5 text-xs text-[#4B5E5B]">
                  <span className="truncate">Pelaporan Terverifikasi Akun Warga</span>
                  <span className="font-mono font-semibold text-[#1D5C53]">Maks 5/hari</span>
                </figcaption>
              </figure>
              <DataSourceTag
                source="Dokumentasi Lapangan Pengelolaan Sampah Bandung"
                date="2026"
                kind="RISET_PRIMER"
              />
            </div>
          </ScrollReveal>
        </li>
      </ol>
    </section>
  );
}
