"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BarChart3, Calendar, ChevronDown, ExternalLink } from "lucide-react";
import { OfficialDataSection } from "@/features/dashboard/OfficialDataSection";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { EASE_STANDARD } from "@/components/motion/Primitives";
import type { OfficialSourceLink } from "@/lib/data/official-bandung-waste";

export interface MonthlyHandlingPoint {
  month: string;
  shortLabel: string;
  ton: number;
}

export function LandingDataTransparency({
  monthly2025,
  avgDailyTon,
  managedPercent,
  sources,
}: {
  monthly2025: MonthlyHandlingPoint[];
  avgDailyTon: number;
  managedPercent: number;
  sources: OfficialSourceLink[];
}) {
  const prefersReduced = useReducedMotion();
  const [showFullStats, setShowFullStats] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    monthly2025[monthly2025.length - 1]?.month ?? ""
  );

  const maxTon = Math.max(...monthly2025.map((m) => m.ton), 1);
  const activePoint =
    monthly2025.find((m) => m.month === selectedMonth) ??
    monthly2025[monthly2025.length - 1] ??
    null;

  return (
    <div className="space-y-8">
      {/* Baris Editorial 3-Kolom Persis Referensi High-Fidelity */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Kolom Kiri (4 kol): Deskripsi + CTA Pill Melingkar (Tanpa Dash Oranye) */}
        <div className="flex flex-col justify-between gap-5 lg:col-span-4">
          <div className="space-y-3.5">
            <h2 id="kredibilitas-heading" className="section-title text-[#1B2A28]">
              Data &amp; Transparansi untuk Bandung yang Lebih Baik
            </h2>
            <p className="max-w-[44ch] text-sm leading-relaxed text-[#4B5E5B]">
              Akses data pengelolaan sampah secara terbuka dari Open Data DLH Kota Bandung, Satu
              Data Kab. Bandung, dan Galura Data Jabar untuk mendukung transparansi publik.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-expanded={showFullStats}
              aria-controls="official-stats-drawer"
              onClick={() => setShowFullStats((prev) => !prev)}
              className="btn-tactile group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#1D5C53] px-6 text-sm font-bold text-white hover:bg-[#15453E]"
            >
              <span>{showFullStats ? "Sembunyikan Statistik Lengkap" : "Lihat Statistik Lengkap"}</span>
              {showFullStats ? (
                <ChevronDown className="h-4 w-4 shrink-0 rotate-180" aria-hidden="true" />
              ) : (
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>

        {/* Kolom Tengah (5 kol): Grafik Penanganan Sampah Aktual 2025 */}
        <div className="flex flex-col justify-between rounded-xl border border-[#D1DDD9] bg-white p-5 lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#1B2A28]">
                <BarChart3 className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                <span>Rata-rata Penanganan Sampah (2025)</span>
              </h3>
              <p className="mt-0.5 text-xs text-[#4B5E5B]">
                Open Data DLH Kota Bandung · Satuan ton/bulan
              </p>
            </div>
            {activePoint && (
              <div className="rounded-md bg-[#E6F2EF] px-2.5 py-1 text-right">
                <span className="block text-[10px] font-semibold text-[#4B5E5B]">
                  {activePoint.month} 2025
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[#1D5C53]">
                  {Math.round(activePoint.ton).toLocaleString("id-ID")} ton
                </span>
              </div>
            )}
          </div>

          <div
            role="group"
            aria-label="Grafik penanganan sampah bulanan Kota Bandung 2025"
            className="mt-5 grid h-36 grid-cols-12 items-end gap-0.5 border-b border-[#D1DDD9] pb-2 sm:gap-1.5"
          >
            {monthly2025.map((pt, idx) => {
              const heightPct = Math.max(14, Math.round((pt.ton / maxTon) * 100));
              const isSelected = activePoint?.month === pt.month;
              return (
                <button
                  key={pt.month}
                  type="button"
                  onClick={() => setSelectedMonth(pt.month)}
                  onMouseEnter={() => setSelectedMonth(pt.month)}
                  aria-label={`${pt.month} 2025: ${Math.round(pt.ton).toLocaleString("id-ID")} ton`}
                  aria-pressed={isSelected}
                  className="group flex h-full flex-col items-center justify-end gap-1.5 rounded-sm focus-visible:outline-offset-2"
                >
                  <div className="flex h-full w-full items-end">
                    <motion.span
                      initial={prefersReduced ? { scaleY: 1 } : { scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.4,
                        delay: prefersReduced ? 0 : idx * 0.025,
                        ease: EASE_STANDARD,
                      }}
                      style={{
                        height: `${heightPct}%`,
                        transformOrigin: "bottom center",
                      }}
                      className={`block w-full rounded-t-sm transition-colors duration-150 ${
                        isSelected
                          ? "bg-[#D97706]"
                          : "bg-[#1D5C53]/80 group-hover:bg-[#1D5C53]"
                      }`}
                    />
                  </div>
                  <span className="font-mono text-[8px] font-semibold text-[#4B5E5B] sm:text-[10px]">
                    {pt.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5E5B]">
            <span>
              Rata-rata harian:{" "}
              <strong className="font-mono text-[#1B2A28] tabular-nums">
                {avgDailyTon.toLocaleString("id-ID", { maximumFractionDigits: 2 })} t/hari
              </strong>
            </span>
            <span className="font-mono font-semibold text-[#1D5C53] tabular-nums">
              {managedPercent}% terkelola
            </span>
          </div>
        </div>

        {/* Kolom Kanan (3 kol): Jadwal Mingguan Bersih ("Setiap" / "Minggu" 2 Baris Besar, Tanpa Bagian Bawah) */}
        <div className="flex flex-col justify-center rounded-xl border border-[#D1DDD9] bg-white p-6 lg:col-span-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1B2A28]">
            <Calendar className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            <span>Jadwal Mingguan</span>
          </div>

          <p className="mt-4 text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-[#1B2A28] sm:text-[2.6rem]">
            <span className="block">Setiap</span>
            <span className="block">Minggu</span>
          </p>
          <p className="mt-2.5 text-sm text-[#4B5E5B]">di seluruh Bandung Raya</p>
        </div>
      </div>

      {/* Panel Statistik Lengkap (OfficialDataSection + Tabel Sumber Resmi — Expandable) */}
      <AnimatePresence initial={false}>
        {showFullStats && (
          <motion.div
            id="official-stats-drawer"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: prefersReduced ? 0.08 : 0.25, ease: EASE_STANDARD }}
            className="space-y-6 border-t border-[#D1DDD9] pt-6"
          >
            <OfficialDataSection />

            <div className="space-y-2.5">
              <div
                className="table-wrapper"
                tabIndex={0}
                role="region"
                aria-label="Daftar sumber data resmi GeoSirkul"
              >
                <table className="responsive-table">
                  <thead>
                    <tr>
                      <th scope="col">Instansi / Portal</th>
                      <th scope="col">Cakupan Dataset</th>
                      <th scope="col">Jenis Data</th>
                      <th scope="col">Tautan Resmi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sources.map((src) => (
                      <tr key={src.id}>
                        <th scope="row" className="font-bold text-[#1B2A28]">
                          {src.agency}
                        </th>
                        <td data-label="Cakupan" className="text-[#4B5E5B]">
                          {src.scope}
                        </td>
                        <td data-label="Jenis">
                          <span className="inline-flex rounded-md border border-[#1D5C53]/25 bg-[#E6F2EF] px-2 py-0.5 text-xs font-semibold text-[#1D5C53]">
                            Data Resmi
                          </span>
                        </td>
                        <td data-label="Tautan">
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#1D5C53] underline-offset-4 hover:underline"
                          >
                            <span>Buka Portal</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DataSourceTag
                source="Katalog Portal Data Terbuka Pemprov Jabar, Pemkot Bandung, Pemkab Bandung & KLH RI"
                date="Diperbarui 2025–2026"
                kind="REAL_OPEN_DATA"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
