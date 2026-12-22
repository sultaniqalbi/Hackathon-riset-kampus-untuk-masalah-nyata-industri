"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Navigation,
  Truck,
} from "lucide-react";
import type { LandingQueueCase } from "@/lib/landing-data";

const SEVERITY_BADGE: Record<LandingQueueCase["severity"], string> = {
  critical: "bg-[#FEE2E2] text-[#991B1B] border border-[#B91C1C]/20",
  warn: "bg-[#FEF3C7] text-[#92400E] border border-[#B45309]/25",
  safe: "bg-[#E6F1EE] text-[#165249] border border-[#165249]/20",
};

const SEVERITY_DOT: Record<LandingQueueCase["severity"], string> = {
  critical: "#B91C1C",
  warn: "#B45309",
  safe: "#165249",
};

export function LiveAlertMapPreview({ cases }: { cases: LandingQueueCase[] }) {
  const prefersReduced = useReducedMotion();
  const [regionFilter, setRegionFilter] = useState<"ALL" | "32.73" | "32.04">("ALL");
  const [selectedId, setSelectedId] = useState<string>(cases[0]?.id ?? "");

  const visibleCases = useMemo(() => {
    if (regionFilter === "ALL") return cases;
    const filtered = cases.filter((item) => item.regionCode === regionFilter);
    return filtered.length > 0 ? filtered : cases;
  }, [cases, regionFilter]);

  const activeCase =
    visibleCases.find((item) => item.id === selectedId) ?? visibleCases[0] ?? cases[0];

  function handleFilterChange(next: "ALL" | "32.73" | "32.04") {
    setRegionFilter(next);
    const matching =
      next === "ALL" ? cases : cases.filter((item) => item.regionCode === next);
    if (matching.length > 0 && !matching.some((item) => item.id === selectedId)) {
      setSelectedId(matching[0].id);
    }
  }

  if (!activeCase) return null;

  return (
    <div className="space-y-5">
      {/* Header Terbuka + Filter Wilayah Sejajar */}
      <div className="flex flex-col gap-4 border-b border-[#CBD7D3] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h2 id="queue-preview-heading" className="section-title text-balance text-[#142220]">
            Daftar kerja operasional dan rincian wilayah
          </h2>
          <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-[#485B57]">
            Pilih salah satu kondisi di Bandung Raya untuk melihat status awal, tindakan yang
            diizinkan bagi petugas, serta rute tindak lanjutnya.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter wilayah antrean"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { id: "ALL", label: "Semua Wilayah" },
              { id: "32.73", label: "Kota Bandung" },
              { id: "32.04", label: "Kab. Bandung" },
            ] as const
          ).map((opt) => {
            const active = regionFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilterChange(opt.id)}
                className={
                  active
                    ? "min-h-[44px] rounded-md bg-[#165249] px-3.5 py-2 text-xs font-semibold text-white transition-[transform,background-color] duration-100 active:scale-[0.98]"
                    : "min-h-[44px] rounded-md border border-[#CBD7D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#142220] transition-[transform,border-color,background-color] duration-100 hover:border-[#165249] hover:bg-[#E6F1EE] active:scale-[0.98]"
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Satu Bidang Master-Detail Terpadu */}
      <div className="grid overflow-hidden rounded-xl border border-[#CBD7D3] bg-white lg:grid-cols-12 lg:divide-x lg:divide-[#CBD7D3]">
        {/* Daftar Kerja (5 kolom) */}
        <div aria-label="Daftar item operasional prioritas" className="min-w-0 lg:col-span-5">
          <div className="split-bar border-b border-[#CBD7D3] bg-[#EDF2EE] px-4 py-3 text-xs font-semibold text-[#142220]">
            <span>Antrean Prioritas</span>
            <span className="font-mono text-[#485B57] tabular-nums">
              {visibleCases.length} item
            </span>
          </div>

          <ul className="divide-y divide-[#CBD7D3]">
            {visibleCases.map((item) => {
              const isSelected = item.id === activeCase.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(item.id)}
                    className={`flex min-h-[84px] w-full flex-col gap-1.5 border-l-4 px-4 py-3.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? "border-l-[#165249] bg-[#E6F1EE]/65"
                        : "border-l-transparent bg-white hover:bg-[#F6F8F6]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#165249]">{item.code}</span>
                        <span className="text-[#485B57]">{item.regionLabel}</span>
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${SEVERITY_BADGE[item.severity]}`}
                      >
                        {item.initialStatus}
                      </span>
                    </div>

                    <span className="text-sm font-semibold leading-snug text-[#142220]">
                      {item.title}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs text-[#485B57]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#165249]" aria-hidden="true" />
                      <span className="truncate">{item.location}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Peta Vektor Tersinkronisasi + Rincian Item Aktif (7 kolom) */}
        <article aria-live="polite" className="min-w-0 lg:col-span-7">
          <div className="surface-dark relative border-b border-[#CBD7D3] bg-[#0F3E37] p-4 sm:p-5">
            <div className="split-bar mb-2 text-xs text-[#E6F1EE]">
              <span className="font-semibold text-white">Peta Cekungan Bandung</span>
              <span className="font-mono text-[11px] text-[#E6F1EE]/85 tabular-nums">
                {activeCase.coordsLabel}
              </span>
            </div>

            <svg
              role="img"
              aria-label={`Lokasi ${activeCase.title} pada peta Kota Bandung dan Kabupaten Bandung`}
              viewBox="0 0 680 340"
              className="h-auto w-full"
            >
              <g fill="none" stroke="#E6F1EE" strokeOpacity="0.12" strokeWidth="1">
                <path d="M12 52 Q180 18 360 60 T668 42" />
                <path d="M12 122 Q210 82 388 128 T668 104" />
                <path d="M12 198 Q230 154 410 198 T668 176" />
                <path d="M12 272 Q195 238 405 278 T668 254" />
              </g>

              <path
                d="M96 228 L172 94 L364 56 L578 98 L614 230 L496 312 L218 316 Z"
                fill="#1E5C7A"
                fillOpacity="0.32"
                stroke="#E6F1EE"
                strokeOpacity="0.55"
                strokeWidth="1.75"
                strokeDasharray="6 4"
              />

              <path
                d="M254 126 L436 114 L494 188 L412 236 L268 218 Z"
                fill="#165249"
                fillOpacity="0.88"
                stroke="#E6F1EE"
                strokeWidth="2"
              />

              <text x="366" y="146" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
                Kota Bandung
              </text>
              <text x="494" y="276" textAnchor="middle" fill="#E6F1EE" fontSize="12" fontWeight="600">
                Kabupaten Bandung
              </text>

              {visibleCases.map((item) => {
                const isSelected = item.id === activeCase.id;
                const fill = SEVERITY_DOT[item.severity];
                return (
                  <g
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={item.svgX}
                        cy={item.svgY}
                        r="16"
                        fill="#FFFFFF"
                        fillOpacity="0.22"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      cx={item.svgX}
                      cy={item.svgY}
                      r={isSelected ? "8" : "6"}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    >
                      <title>{`${item.code} - ${item.title}`}</title>
                    </circle>
                  </g>
                );
              })}
            </svg>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-2.5 text-[11px] text-[#E6F1EE]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#B91C1C]" aria-hidden="true" />
                <span>Kritis / Baru</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#B45309]" aria-hidden="true" />
                <span>Waspada / Diproses</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#165249] ring-1 ring-white/70" aria-hidden="true" />
                <span>Terjadwal / Aman</span>
              </span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCase.id}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0.05 : 0.16 }}
              className="space-y-4 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-md bg-[#EDF2EE] px-2 py-0.5 font-mono font-semibold text-[#165249]">
                    {activeCase.code}
                  </span>
                  <span className="text-[#485B57]">{activeCase.regionLabel}</span>
                  <span className="text-[#485B57]">{activeCase.category}</span>
                </div>
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold tabular-nums ${SEVERITY_BADGE[activeCase.severity]}`}
                >
                  {activeCase.initialStatus}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold leading-snug text-[#142220]">{activeCase.title}</h3>
                <p className="mt-1 text-sm text-[#485B57]">{activeCase.location}</p>
              </div>

              <dl className="grid gap-4 border-y border-[#CBD7D3] py-3.5 text-xs sm:grid-cols-3">
                <div className="min-w-0">
                  <dt className="flex items-center gap-1.5 font-semibold text-[#485B57]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                    <span>Status awal</span>
                  </dt>
                  <dd className="mt-1 font-semibold text-[#142220]">{activeCase.initialStatus}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="flex items-center gap-1.5 font-semibold text-[#485B57]">
                    {activeCase.category === "Truk TPA" ? (
                      <Truck className="h-3.5 w-3.5 shrink-0 text-[#165249]" aria-hidden="true" />
                    ) : (
                      <Navigation className="h-3.5 w-3.5 shrink-0 text-[#165249]" aria-hidden="true" />
                    )}
                    <span>Tindakan diizinkan</span>
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#142220]">{activeCase.allowedAction}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="flex items-center gap-1.5 font-semibold text-[#485B57]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#165249]" aria-hidden="true" />
                    <span>Status akhir</span>
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#142220]">{activeCase.targetOutcome}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={activeCase.detailHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#B45309] px-4 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98]"
                >
                  <span>{activeCase.detailActionLabel}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>

                {activeCase.secondaryHref && activeCase.secondaryLabel && (
                  <Link
                    href={activeCase.secondaryHref}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#CBD7D3] bg-white px-4 py-2 text-sm font-semibold text-[#142220] transition-[transform,border-color,background-color] duration-100 hover:border-[#165249] hover:bg-[#E6F1EE] active:scale-[0.98]"
                  >
                    {activeCase.secondaryLabel}
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </article>
      </div>
    </div>
  );
}
