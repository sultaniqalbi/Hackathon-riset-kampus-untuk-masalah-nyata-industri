"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Role, DataSource } from "@prisma/client";
import { Map, Upload, ShoppingBag, ClipboardCheck, AlertTriangle, Sparkles, Search, ArrowUpDown } from "lucide-react";
import { formatKg, getCapacityInfo } from "@/lib/geo/bandung-math";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";
import { AnimatedBar, RollingNumber } from "@/components/motion/Primitives";

export interface DashboardTpsRow {
  id: string;
  code: string;
  name: string;
  address: string;
  kecamatan: string;
  kabupatenKode: string;
  currentVolumeKg: number;
  maxCapacityKg: number;
  recycledTotalKg: number;
  trustScore: number;
  dataSource: DataSource;
}

export function DashboardClient({
  rows,
  role,
  kelurahanCount,
}: {
  rows: DashboardTpsRow[];
  role: Role;
  kelurahanCount: number;
}) {
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState<"ALL" | "32.73" | "32.04">("ALL");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | DataSource>("ALL");
  const [sortBy, setSortBy] = useState<"code" | "volume" | "percent" | "trust">("code");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  function toggleSort(key: "volume" | "percent" | "trust") {
    if (sortBy === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("desc");
    }
  }

  const showTrustScore = role !== Role.WARGA;
  const isSuperAdmin = role === Role.SUPER_ADMIN;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (regionFilter !== "ALL" && r.kabupatenKode !== regionFilter) return false;
      if (sourceFilter !== "ALL" && r.dataSource !== sourceFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.kecamatan.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q)
      );
    });
    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortBy === "volume") return (a.currentVolumeKg - b.currentVolumeKg) * dir;
      if (sortBy === "percent") {
        return (a.currentVolumeKg / Math.max(a.maxCapacityKg, 1) - b.currentVolumeKg / Math.max(b.maxCapacityKg, 1)) * dir;
      }
      if (sortBy === "trust") return (a.trustScore - b.trustScore) * dir;
      return a.code.localeCompare(b.code) * dir;
    });
  }, [rows, query, regionFilter, sourceFilter, sortBy, sortDir]);

  const totalVolume = filtered.reduce((s, r) => s + r.currentVolumeKg, 0);
  const criticalCount = filtered.filter((r) => getCapacityInfo(r.currentVolumeKg, r.maxCapacityKg).status === "KRITIS").length;

  const actionButtons = [
    { href: "/peta", label: "Peta Geospasial", icon: Map, show: true, primary: false },
    { href: "/input-data", label: "Input Data", icon: Upload, show: role === Role.ADMIN_TPS || isSuperAdmin, primary: true },
    { href: "/lapor-sampah", label: "Kirim Laporan", icon: AlertTriangle, show: role === Role.WARGA || isSuperAdmin, primary: role === Role.WARGA },
    { href: "/laporan", label: "Terima Laporan", icon: ClipboardCheck, show: role === Role.PEMANTAU || role === Role.ADMIN_TPS || isSuperAdmin, primary: role === Role.PEMANTAU },
    { href: "/marketplace", label: "Marketplace", icon: ShoppingBag, show: true, primary: false },
    { href: "/rekomendasi-ai", label: "AI Daur Ulang", icon: Sparkles, show: true, primary: false },
  ].filter((a) => a.show);

  const tableColSpan = 4 + (showTrustScore ? 1 : 0) + (isSuperAdmin ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* KPI Ringkas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
          <div className="text-xs font-medium text-[#4B5E5B]">Total TPS Terpantau</div>
          <div className="mt-1 text-3xl font-extrabold text-[#1B2A28]">
            <RollingNumber value={filtered.length} />
          </div>
          <div className="mt-1 text-xs text-[#1D5C53]">Kota &amp; Kab. Bandung</div>
        </div>
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
          <div className="text-xs font-medium text-[#4B5E5B]">Total Volume Terkini</div>
          <div className="mt-1 text-3xl font-extrabold tabular-nums text-[#1B2A28]">{formatKg(totalVolume)}</div>
          <div className="mt-1 text-xs text-[#4B5E5B]">Akumulasi TPS aktif</div>
        </div>
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
          <div className="text-xs font-medium text-[#4B5E5B]">TPS Status Kritis (&ge;90%)</div>
          <div className="mt-1 text-3xl font-extrabold text-[#B91C1C]">
            <RollingNumber value={criticalCount} />
          </div>
          <div className="mt-1 text-xs text-[#4B5E5B]">Perlu pengalihan / angkut</div>
        </div>
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
          <div className="text-xs font-medium text-[#4B5E5B]">Kelurahan/Desa Resmi</div>
          <div className="mt-1 text-3xl font-extrabold text-[#1D5C53]">
            <RollingNumber value={kelurahanCount} />
          </div>
          <div className="mt-1 text-xs text-[#4B5E5B]">Kepmendagri 2430-2025</div>
        </div>
      </div>

      {/* Tombol Aksi Sesuai Role */}
      <section aria-label="Aksi cepat sesuai peran" className="flex flex-wrap items-center gap-2.5">
        {actionButtons.map((btn) => {
          const Icon = btn.icon;
          return (
            <Link
              key={btn.href}
              href={btn.href}
              className={
                btn.primary
                  ? "inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#B45309]"
                  : "inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#1D5C53] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#1D5C53] transition hover:bg-[#E6F2EF]"
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{btn.label}</span>
            </Link>
          );
        })}
      </section>

      {/* Filter & Pencarian */}
      <search className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4">
        <div className="relative min-w-[240px] flex-1">
          <label htmlFor="tps-search" className="sr-only">Cari nama TPS, alamat, atau kecamatan</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
          <input
            id="tps-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama TPS, alamat, atau kecamatan..."
            className="min-h-[44px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] pl-9 pr-3 text-sm text-[#1B2A28]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="region-filter" className="sr-only">Filter Wilayah</label>
          <select
            id="region-filter"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as "ALL" | "32.73" | "32.04")}
            className="min-h-[44px] rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3 text-sm text-[#1B2A28]"
          >
            <option value="ALL">Semua Wilayah (Bandung Raya)</option>
            <option value="32.73">Kota Bandung (32.73)</option>
            <option value="32.04">Kabupaten Bandung (32.04)</option>
          </select>

          {isSuperAdmin && (
            <select
              aria-label="Filter Sumber Data"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as "ALL" | DataSource)}
              className="min-h-[44px] rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3 text-sm text-[#1B2A28]"
            >
              <option value="ALL">Semua Sumber Data</option>
              <option value={DataSource.REAL_OPEN_DATA}>Data Resmi</option>
              <option value={DataSource.SIMULATED_DUMMY}>Data Simulasi</option>
            </select>
          )}
        </div>
      </search>

      {/* Tabel TPS Responsif (Modern Web Guidance) */}
      <div tabIndex={0} role="region" aria-labelledby="tps-table-caption" className="table-wrapper">
        <table className="responsive-table">
          <caption id="tps-table-caption" className="sr-only">
            Daftar seluruh TPS Kota dan Kabupaten Bandung beserta volume dan status kapasitas
          </caption>
          <thead>
            <tr>
              <th scope="col">Nama TPS</th>
              <th scope="col">Alamat</th>
              <th scope="col" aria-sort={sortBy === "volume" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" onClick={() => toggleSort("volume")} className="inline-flex items-center gap-1 font-semibold hover:text-brand">
                  <span>Volume Terkini</span>
                  <ArrowUpDown className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th scope="col" aria-sort={sortBy === "percent" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" onClick={() => toggleSort("percent")} className="inline-flex items-center gap-1 font-semibold hover:text-brand">
                  <span>Status Kapasitas</span>
                  <ArrowUpDown className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              {showTrustScore && (
                <th scope="col" aria-sort={sortBy === "trust" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                  <button type="button" onClick={() => toggleSort("trust")} className="inline-flex items-center gap-1 font-semibold hover:text-brand">
                    <span>Skor Kepercayaan</span>
                    <ArrowUpDown className="size-3.5" aria-hidden="true" />
                  </button>
                </th>
              )}
              {isSuperAdmin && <th scope="col">Wilayah &amp; Sumber</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((tps) => {
              const cap = getCapacityInfo(tps.currentVolumeKg, tps.maxCapacityKg);
              return (
                <tr key={tps.id} className="hover:bg-[#F9FBF9]">
                  <th scope="row" className="font-bold text-[#1B2A28]">
                    <div>{tps.name}</div>
                    <div className="font-mono text-xs font-normal text-[#4B5E5B]">{tps.code} · Kec. {tps.kecamatan}</div>
                  </th>
                  <td data-label="Alamat" className="max-w-xs text-[#4B5E5B]">{tps.address}</td>
                  <td data-label="Volume Terkini" className="tabular-nums font-semibold text-[#1B2A28]">
                    {formatKg(tps.currentVolumeKg)}
                    <div className="text-xs font-normal text-[#4B5E5B]">dari {formatKg(tps.maxCapacityKg)}</div>
                  </td>
                  <td data-label="Status Kapasitas">
                    <div className="flex flex-col items-end gap-1.5 sm:items-start">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${cap.badgeClass}`}>
                        <span>{cap.label}</span>
                        <span className="tabular-nums">({cap.percent}%)</span>
                      </span>
                      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#E6F2EF]" aria-hidden="true">
                        <AnimatedBar percent={cap.percent} color={cap.color} className="rounded-full" />
                      </div>
                    </div>
                  </td>
                  {showTrustScore && (
                    <td data-label="Skor Kepercayaan" className="tabular-nums font-bold text-[#1D5C53]">
                      {tps.trustScore} / 100
                    </td>
                  )}
                  {isSuperAdmin && (
                    <td data-label="Sumber Data">
                      <div className="flex flex-col items-end gap-1 sm:items-start">
                        <span className="font-mono text-xs text-[#4B5E5B]">
                          {tps.kabupatenKode === "32.73" ? "Kota Bandung (32.73)" : "Kab. Bandung (32.04)"}
                        </span>
                        <DataSourceBadge source={tps.dataSource} />
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={tableColSpan} className="py-10 text-center text-sm text-[#4B5E5B]">
                  <p>Tidak ada TPS yang cocok dengan filter pencarian.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setRegionFilter("ALL");
                      setSourceFilter("ALL");
                    }}
                    className="mt-3 inline-flex min-h-[40px] items-center rounded-lg border border-brand px-4 py-1.5 text-xs font-bold text-brand hover:bg-sage"
                  >
                    Reset Semua Filter
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
