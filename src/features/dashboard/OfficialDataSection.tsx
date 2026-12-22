"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, ExternalLink, MapPin, Recycle, Truck } from "lucide-react";
import { DataSourceTag } from "@/components/ui/DataSourceTag";

interface OfficialStatsPayload {
  ritasiSarimukti: {
    status: string;
    count: number;
    totalsByYearAndRegion: Record<string, Record<string, number>>;
  };
  tonaseSarimukti: {
    count: number;
    totalData: number;
    totalsByYearAndRegion: Record<string, Record<string, number>>;
    avgTonPerRit2024: Record<string, number>;
  };
  kotaBandung: {
    summary2025: {
      totalPotentialTonPerYear: number;
      avgDailyTonPerDay: number;
      totalManagedTonPerYear: number;
      managedPercent: number;
    };
    produksiByJenis: {
      count: number;
      rows: Array<{
        jenis_sampah: string;
        produksi_sampah: number;
        satuan: string;
        tahun: number;
      }>;
    };
    penangananBulanan: {
      count: number;
      totalsByYear: Record<string, { months: number; totalTon: number }>;
    };
    tpsArchive: {
      tpsCount: number;
      armadaTotal: number;
    };
  };
  kabBandung: {
    yearly: Array<{
      year: number;
      potentialTonPerYear: number;
      managedTonPerYear: number | null;
      managedPercent: number | null;
    }>;
    tpsPerDesa: {
      desaCount: number;
      ada: number;
      tidakAda: number;
      yearsIncluded: number[];
    };
  };
  tpaRegional: Array<{
    id: string;
    name: string;
    role: string;
    location: string;
    areaHa: string;
    capacityTonPerDay: string;
    technology: string;
    status: string;
  }>;
  sources: Array<{
    id: string;
    agency: string;
    scope: string;
    url: string;
  }>;
}

const fmt = (n: number, digits = 0) =>
  n.toLocaleString("id-ID", { maximumFractionDigits: digits });

const REGIONS = [
  "KOTA BANDUNG",
  "KABUPATEN BANDUNG",
  "KABUPATEN BANDUNG BARAT",
  "KOTA CIMAHI",
];

const SHORT_REGION: Record<string, string> = {
  "KOTA BANDUNG": "Kota Bandung",
  "KABUPATEN BANDUNG": "Kab. Bandung",
  "KABUPATEN BANDUNG BARAT": "Kab. Bandung Barat",
  "KOTA CIMAHI": "Kota Cimahi",
};

export function OfficialDataSection() {
  const [data, setData] = useState<OfficialStatsPayload | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/official-stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: OfficialStatsPayload | null) => {
        if (active && json) setData(json);
      })
      .catch(() => {
        // biarkan section tidak crash saat offline
      });
    return () => {
      active = false;
    };
  }, []);

  const availableYears = useMemo(() => {
    if (!data) return [2025];
    const ys = Array.from(
      new Set(data.kotaBandung.produksiByJenis.rows.map((r) => r.tahun))
    ).sort((a, b) => b - a);
    return ys.length ? ys : [2025];
  }, [data]);

  const jenisForYear = useMemo(() => {
    if (!data) return [];
    return data.kotaBandung.produksiByJenis.rows
      .filter((r) => r.tahun === selectedYear)
      .sort((a, b) => b.produksi_sampah - a.produksi_sampah);
  }, [data, selectedYear]);

  const maxJenis = useMemo(
    () => Math.max(...jenisForYear.map((r) => r.produksi_sampah), 1),
    [jenisForYear]
  );

  const kab2024 = data?.kabBandung.yearly.find((y) => y.year === 2024);

  if (!data) {
    return (
      <section className="rounded-xl border border-[#D1DDD9] bg-white p-5 text-xs text-[#4B5E5B]">
        Memuat statistik resmi Bandung Raya...
      </section>
    );
  }

  return (
    <section
      aria-labelledby="official-stats-heading"
      className="space-y-5 rounded-xl border border-[#D1DDD9] bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D1DDD9] pb-3">
        <div>
          <h2
            id="official-stats-heading"
            className="flex items-center gap-2 text-base font-extrabold text-[#1B2A28] sm:text-lg"
          >
            <BarChart3 className="h-5 w-5 text-[#1D5C53]" aria-hidden="true" />
            <span>Data Resmi Persampahan Bandung Raya</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#4B5E5B]">
            Sumber: Galura Data Jabar, Open Data Kota Bandung, Satu Data Kab. Bandung &amp; arsip DLH.
          </p>
        </div>
        <span className="text-[11px] font-bold text-[#1D5C53]">
          {data.ritasiSarimukti.count} ritasi · {data.tonaseSarimukti.count} tonase · {data.kotaBandung.produksiByJenis.count} jenis
        </span>
      </div>

      {/* Ringkasan KPI Resmi — 1 baris dengan garis pemisah */}
      <dl className="grid grid-cols-1 divide-y divide-[#D1DDD9] rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-4 sm:border-b sm:border-r sm:border-[#D1DDD9] lg:border-b-0 lg:border-r-0">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5E5B]">
            <Recycle className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
            <span>Kota Bandung (2025)</span>
          </dt>
          <dd className="mt-1 text-xl font-extrabold tabular-nums text-[#1B2A28]">
            {fmt(data.kotaBandung.summary2025.totalPotentialTonPerYear, 0)} ton
          </dd>
          <div className="mt-0.5 text-[11px] font-semibold text-[#1D5C53]">
            {data.kotaBandung.summary2025.managedPercent}% terkelola · {fmt(data.kotaBandung.summary2025.avgDailyTonPerDay, 1)} t/hari
          </div>
        </div>

        <div className="p-4 sm:border-b sm:border-[#D1DDD9] lg:border-b-0">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5E5B]">
            <Recycle className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
            <span>Kab. Bandung (2024)</span>
          </dt>
          <dd className="mt-1 text-xl font-extrabold tabular-nums text-[#1B2A28]">
            {kab2024?.managedTonPerYear != null
              ? `${fmt(kab2024.managedTonPerYear, 0)} ton`
              : "Data belum tersedia"}
          </dd>
          <div className="mt-0.5 text-[11px] font-semibold text-[#1D5C53]">
            {kab2024?.managedPercent ?? 0}% terkelola dari {fmt(kab2024?.potentialTonPerYear ?? 0, 0)} ton
          </div>
        </div>

        <div className="p-4 sm:border-r sm:border-[#D1DDD9] lg:border-r-0">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5E5B]">
            <Truck className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
            <span>Arsip TPS &amp; Armada</span>
          </dt>
          <dd className="mt-1 text-xl font-extrabold tabular-nums text-[#1B2A28]">
            {data.kotaBandung.tpsArchive.tpsCount} TPS
          </dd>
          <div className="mt-0.5 text-[11px] font-semibold text-[#4B5E5B]">
            {data.kotaBandung.tpsArchive.armadaTotal} armada tercatat di Kota Bandung
          </div>
        </div>

        <div className="p-4">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5E5B]">
            <MapPin className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
            <span>TPS Desa Kab. Bandung</span>
          </dt>
          <dd className="mt-1 text-xl font-extrabold tabular-nums text-[#1B2A28]">
            {data.kabBandung.tpsPerDesa.ada} / {data.kabBandung.tpsPerDesa.desaCount} desa
          </dd>
          <div className="mt-0.5 text-[11px] font-semibold text-[#B91C1C]">
            {data.kabBandung.tpsPerDesa.tidakAda} desa belum punya TPS ({data.kabBandung.tpsPerDesa.yearsIncluded.join(",")})
          </div>
        </div>
      </dl>

      {/* Dua Grafik Utama Side-by-Side */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Grafik 1: Tonase TPA Sarimukti 2024 vs 2025 + Ton/Rit */}
        <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#1B2A28]">
                Tonase Masuk TPA Sarimukti (TON)
              </h3>
              <p className="text-[11px] text-[#4B5E5B]">
                Klik baris wilayah untuk melihat rata-rata ton per rit resmi (2024)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-[#4B5E5B]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1D5C53]" /> 2024
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#D97706]" /> 2025
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {(() => {
              const t24 = data.tonaseSarimukti.totalsByYearAndRegion["2024"] ?? {};
              const t25 = data.tonaseSarimukti.totalsByYearAndRegion["2025"] ?? {};
              const maxTon = Math.max(
                ...REGIONS.flatMap((r) => [t24[r] ?? 0, t25[r] ?? 0]),
                1
              );
              return REGIONS.map((region) => {
                const v24 = t24[region] ?? 0;
                const v25 = t25[region] ?? 0;
                const avg = data.tonaseSarimukti.avgTonPerRit2024[region];
                const isActive = activeRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setActiveRegion(isActive ? null : region)}
                    className={`w-full rounded-lg border p-2 text-left transition-colors ${
                      isActive
                        ? "border-[#1D5C53] bg-white shadow-xs"
                        : "border-transparent hover:border-[#D1DDD9] hover:bg-white/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#1B2A28]">
                        {SHORT_REGION[region] ?? region}
                      </span>
                      <span className="text-[11px] font-semibold tabular-nums text-[#4B5E5B]">
                        {avg ? `${avg} ton/rit` : ""}
                      </span>
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-sm bg-[#E6F2EF]">
                          <div
                            style={{ width: `${Math.max(4, Math.round((v24 / maxTon) * 100))}%` }}
                            className="h-full rounded-sm bg-[#1D5C53]"
                          />
                        </div>
                        <span className="w-20 text-right text-[10px] font-bold tabular-nums text-[#1D5C53]">
                          {fmt(v24, 0)} t
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-sm bg-[#FEF3C7]/70">
                          <div
                            style={{ width: `${Math.max(4, Math.round((v25 / maxTon) * 100))}%` }}
                            className="h-full rounded-sm bg-[#D97706]"
                          />
                        </div>
                        <span className="w-20 text-right text-[10px] font-bold tabular-nums text-[#B45309]">
                          {fmt(v25, 0)} t
                        </span>
                      </div>
                    </div>
                    {isActive && (
                      <div className="mt-1.5 text-[11px] text-[#1D5C53] tabular-nums">
                        Ritasi 2024: {fmt(data.ritasiSarimukti.totalsByYearAndRegion["2024"]?.[region] ?? 0)} RIT ·
                        2025: {fmt(data.ritasiSarimukti.totalsByYearAndRegion["2025"]?.[region] ?? 0)} RIT
                      </div>
                    )}
                  </button>
                );
              });
            })()}
          </div>
        </div>

        {/* Grafik 2: Produksi Sampah Kota Bandung per Jenis (2018-2025) */}
        <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#1B2A28]">
                Produksi Sampah Kota Bandung / Jenis
              </h3>
              <p className="text-[11px] text-[#4B5E5B]">
                Satuan: ton/hari (Open Data DLH Kota Bandung)
              </p>
            </div>
            <select
              aria-label="Pilih tahun produksi sampah"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="min-h-[44px] rounded-lg border border-[#D1DDD9] bg-white px-3 py-1 text-xs font-bold text-[#1B2A28]"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  Tahun {y}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {jenisForYear.map((item) => (
              <div key={item.jenis_sampah} className="text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#1B2A28]">{item.jenis_sampah}</span>
                  <span className="tabular-nums font-bold text-[#1D5C53]">
                    {fmt(item.produksi_sampah, 1)} t/hari
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-sm bg-[#E6F2EF]">
                  <div
                    style={{ width: `${Math.max(3, Math.round((item.produksi_sampah / maxJenis) * 100))}%` }}
                    className="h-full rounded-sm bg-[#1D5C53]/85"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Spesifikasi TPA Regional Sarimukti vs TPPAS Legok Nangka */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {data.tpaRegional.map((tpa) => (
          <div
            key={tpa.id}
            className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-4 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#1B2A28]">{tpa.name}</h3>
              <span className="rounded-md border border-[#1D5C53]/25 bg-[#E6F2EF] px-2 py-0.5 text-[11px] font-bold text-[#1D5C53]">
                {tpa.role === "EKSISTING" ? "Eksisting" : "Pengganti"}
              </span>
            </div>
            <p className="mt-1 text-[#4B5E5B]">
              {tpa.location} · Luas {tpa.areaHa}
            </p>
            <p className="mt-1 text-[#1B2A28]">
              <strong>Beban/Kapasitas:</strong> {tpa.capacityTonPerDay} · <strong>Teknologi:</strong> {tpa.technology}
            </p>
            <p className="mt-1 font-semibold text-[#B45309]">{tpa.status}</p>
          </div>
        ))}
      </div>

      <DataSourceTag
        source="Galura Data Jabar (2023–2025), Open Data DLH Kota Bandung (2017–2025) & Satu Data Kab. Bandung (2021–2025)"
        date="Diperbarui 2025–2026"
        kind="REAL_OPEN_DATA"
      />

      {/* Tautan Sumber Data Resmi */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#D1DDD9] pt-3 text-[11px] text-[#4B5E5B]">
        <span className="font-bold text-[#1B2A28]">Sumber Resmi:</span>
        {data.sources.slice(0, 5).map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#1D5C53] hover:underline"
          >
            <span>{s.agency}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
