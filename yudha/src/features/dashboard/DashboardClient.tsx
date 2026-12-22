"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Role, DataSource } from "@prisma/client";
import {
  Map,
  Upload,
  ClipboardCheck,
  AlertTriangle,
  Sparkles,
  Search,
  ArrowUpDown,
  Bell,
  Phone,
  ArrowLeft,
  ArrowUpRight,
  Truck,
  ChevronDown,
} from "lucide-react";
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

export interface DashboardMetrics {
  totalReports: number;
  pendingReports: number;
  inProgressReports: number;
  doneReports: number;
  activeTrucks: number;
  myReportsTotal: number;
  myReportsInProgress: number;
  myReportsDone: number;
}

const ROLE_DISPLAY: Record<Role, string> = {
  ADMIN_TPS: "Admin TPS",
  PEMANTAU: "Pemantau DLH",
  WARGA: "Warga",
  SUPER_ADMIN: "Super Admin",
};

const QUICK_CONTACTS = [
  { label: "Posko DLH Kota Bandung", desc: "Koordinasi pengangkutan & laporan", phone: "6281200001001" },
  { label: "Admin TPA Sarimukti", desc: "Status jalur & slot bongkar truk", phone: "6281200001002" },
  { label: "Layanan Pengaduan Warga", desc: "Verifikasi titik sampah liar", phone: "6281200001003" },
];

export function DashboardClient({
  rows,
  role,
  userName,
  kelurahanCount,
  metrics,
  initialQuery = "",
}: {
  rows: DashboardTpsRow[];
  role: Role;
  userName: string;
  kelurahanCount: number;
  metrics: DashboardMetrics;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [regionFilter, setRegionFilter] = useState<"ALL" | "32.73" | "32.04">("ALL");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | DataSource>("ALL");
  const [sortBy, setSortBy] = useState<"code" | "volume" | "percent" | "trust">("percent");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedTpsId, setSelectedTpsId] = useState<string>(rows[0]?.id ?? "");
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const [notifState, setNotifState] = useState<"idle" | "granted" | "denied" | "unsupported">(() => {
    if (typeof window === "undefined") return "idle";
    if (!("Notification" in window)) return "unsupported";
    if (Notification.permission === "granted") return "granted";
    if (Notification.permission === "denied") return "denied";
    return "idle";
  });

  // Restore saved URL filter & active selection on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const region = params.get("region");
    const tps = params.get("tps");
    if (region === "32.73" || region === "32.04") setRegionFilter(region);
    if (tps && rows.some((r) => r.code === tps || r.id === tps)) {
      const match = rows.find((r) => r.code === tps || r.id === tps);
      if (match) setSelectedTpsId(match.id);
    }
  }, [rows]);

  // Persist filter & active selection to URL so returning preserves context
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (regionFilter !== "ALL") params.set("region", regionFilter);
    const selectedObj = rows.find((r) => r.id === selectedTpsId);
    if (selectedObj) params.set("tps", selectedObj.code);
    const qs = params.toString();
    const target = qs ? `/dashboard?${qs}` : "/dashboard";
    if (window.location.pathname + window.location.search !== target) {
      window.history.replaceState(null, "", target);
    }
  }, [query, regionFilter, selectedTpsId, rows]);

  async function requestNotif() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifState("unsupported");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifState(perm === "granted" ? "granted" : "denied");
  }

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
  const isWarga = role === Role.WARGA;
  const isAdminTps = role === Role.ADMIN_TPS;
  const isPemantau = role === Role.PEMANTAU;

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
        return (
          (a.currentVolumeKg / Math.max(a.maxCapacityKg, 1) -
            b.currentVolumeKg / Math.max(b.maxCapacityKg, 1)) *
          dir
        );
      }
      if (sortBy === "trust") return (a.trustScore - b.trustScore) * dir;
      return a.code.localeCompare(b.code) * dir;
    });
  }, [rows, query, regionFilter, sourceFilter, sortBy, sortDir]);

  const activeTps =
    filtered.find((r) => r.id === selectedTpsId) ?? filtered[0] ?? rows[0] ?? null;

  const totalVolume = rows.reduce((s, r) => s + r.currentVolumeKg, 0);
  const totalRecycled = rows.reduce((s, r) => s + r.recycledTotalKg, 0);
  const safeCount = rows.filter(
    (r) => getCapacityInfo(r.currentVolumeKg, r.maxCapacityKg).status === "AMAN"
  ).length;
  const warnCount = rows.filter(
    (r) => getCapacityInfo(r.currentVolumeKg, r.maxCapacityKg).status === "WASPADA"
  ).length;
  const criticalCount = rows.filter(
    (r) => getCapacityInfo(r.currentVolumeKg, r.maxCapacityKg).status === "KRITIS"
  ).length;

  const primaryCta =
    isAdminTps || isSuperAdmin
      ? { href: "/input-data", label: "Catat Setoran" }
      : isPemantau
        ? { href: "/laporan", label: "Verifikasi Laporan" }
        : { href: "/pelaporan", label: "Buat Laporan" };

  const shortcutLinks = [
    { href: "/peta", label: "Peta Geospasial", icon: Map, show: true },
    { href: "/input-data", label: "Input Setoran", icon: Upload, show: isAdminTps || isSuperAdmin },
    { href: "/laporan", label: "Laporan & Peringkat", icon: ClipboardCheck, show: isPemantau || isAdminTps || isSuperAdmin },
    { href: "/pelaporan", label: "Kirim Laporan", icon: AlertTriangle, show: isWarga || isSuperAdmin },
    { href: "/peta?tab=truk", label: "Tracking Truk TPA", icon: Truck, show: isAdminTps || isPemantau || isSuperAdmin },
    { href: "/rekomendasi-ai", label: "AI Daur Ulang", icon: Sparkles, show: true },
  ].filter((item) => item.show);

  function selectTps(tpsId: string) {
    setSelectedTpsId(tpsId);
    setMobileDetailOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Open Header + Primary Action (tanpa hero box berulang) */}
      <header className="flex flex-col gap-4 border-b border-[#CBD7D3] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#165249]">{ROLE_DISPLAY[role]}</p>
          <h1 className="section-title mt-1 text-balance text-[#142220]">
            Selamat datang, {userName}
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-sm text-[#485B57]">
            {isWarga
              ? `Pantau status ${rows.length} TPS aktif di Bandung Raya dan tindak lanjut laporan Anda.`
              : `${criticalCount} TPS berstatus kritis, ${metrics.pendingReports} laporan baru menunggu verifikasi, dan ${kelurahanCount} kelurahan terpetakan.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {notifState === "idle" && (
            <button
              type="button"
              onClick={requestNotif}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
            >
              <Bell className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
              <span>Aktifkan Notifikasi</span>
            </button>
          )}
          <Link
            href={primaryCta.href}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#B45309] px-4 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98]"
          >
            <span>{primaryCta.label}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Satu Bilah Telemetri Menyatu (Menggantikan 4 Looping KPI Cards) */}
      <dl
        aria-label="Ringkasan statistik operasional"
        className="grid grid-cols-2 divide-y divide-[#CBD7D3] overflow-hidden rounded-xl border border-[#CBD7D3] bg-white sm:divide-x sm:divide-y-0 lg:grid-cols-4"
      >
        {isWarga ? (
          <>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Laporan Saya</dt>
              <dd className="mt-1 text-2xl font-bold text-[#142220]">
                <RollingNumber value={metrics.myReportsTotal} />
              </dd>
              <dd className="mt-0.5 text-[11px] text-[#485B57]">Total terkirim</dd>
            </div>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Sedang Diproses</dt>
              <dd className="mt-1 text-2xl font-bold text-[#B45309]">
                <RollingNumber value={metrics.myReportsInProgress} />
              </dd>
              <dd className="mt-0.5 text-[11px] text-[#485B57]">Ditindaklanjuti petugas</dd>
            </div>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Selesai Ditangani</dt>
              <dd className="mt-1 text-2xl font-bold text-[#165249]">
                <RollingNumber value={metrics.myReportsDone} />
              </dd>
              <dd className="mt-0.5 text-[11px] text-[#485B57]">Terkonfirmasi bersih</dd>
            </div>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Daur Ulang Bandung</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-[#142220]">
                {formatKg(totalRecycled)}
              </dd>
              <dd className="mt-0.5 text-[11px] text-[#485B57]">Akumulasi TPS terkelola</dd>
            </div>
          </>
        ) : (
          <>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Laporan Masuk</dt>
              <dd className="mt-1 text-2xl font-bold text-[#142220]">
                <RollingNumber value={metrics.totalReports} />
              </dd>
              <dd className="mt-0.5 text-[11px] text-[#165249]">
                {metrics.doneReports} selesai · {metrics.pendingReports} baru
              </dd>
            </div>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Kondisi {rows.length} TPS</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-semibold tabular-nums">
                <span className="rounded-md bg-[#E6F1EE] px-2 py-0.5 text-[#165249]">
                  Aman {safeCount}
                </span>
                <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[#92400E]">
                  Waspada {warnCount}
                </span>
                <span className="rounded-md bg-[#FEE2E2] px-2 py-0.5 text-[#991B1B]">
                  Kritis {criticalCount}
                </span>
              </dd>
            </div>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Armada Aktif TPA</dt>
              <dd className="mt-1 text-2xl font-bold text-[#142220]">
                <RollingNumber value={metrics.activeTrucks} />
              </dd>
              <dd className="mt-0.5 text-[11px] text-[#485B57]">Tiket bongkar berjalan</dd>
            </div>
            <div className="px-4 py-4 lg:px-5">
              <dt className="text-xs font-medium text-[#485B57]">Total Volume TPS</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-[#142220]">
                {formatKg(totalVolume)}
              </dd>
              <dd className="mt-0.5 text-[11px] text-[#485B57]">
                Terkelola {formatKg(totalRecycled)}
              </dd>
            </div>
          </>
        )}
      </dl>

      {/* Toolbar Pintasan Satu Baris (Menggantikan 6 Looping Quick Action Cards) */}
      <nav
        aria-label="Pintasan modul"
        className="flex flex-wrap items-center gap-2 border-b border-[#CBD7D3] pb-5"
      >
        {shortcutLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#CBD7D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE] hover:text-[#165249]"
            >
              <Icon className="h-4 w-4 shrink-0 text-[#165249]" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Filter & Pencarian Antrean TPS */}
      <search className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <label htmlFor="tps-search" className="sr-only">
            Cari nama TPS, alamat, atau kecamatan
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#485B57]"
            aria-hidden="true"
          />
          <input
            id="tps-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama TPS, kode, alamat, atau kecamatan..."
            className="min-h-[44px] w-full rounded-md border border-[#CBD7D3] bg-white pr-3 pl-9 text-sm text-[#142220] focus:border-[#165249]"
          />
        </div>

        <select
          aria-label="Filter Wilayah"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value as "ALL" | "32.73" | "32.04")}
          className="min-h-[44px] rounded-md border border-[#CBD7D3] bg-white px-3 text-sm text-[#142220]"
        >
          <option value="ALL">Semua Wilayah</option>
          <option value="32.73">Kota Bandung (32.73)</option>
          <option value="32.04">Kabupaten Bandung (32.04)</option>
        </select>

        {isSuperAdmin && (
          <select
            aria-label="Filter Sumber Data"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as "ALL" | DataSource)}
            className="min-h-[44px] rounded-md border border-[#CBD7D3] bg-white px-3 text-sm text-[#142220]"
          >
            <option value="ALL">Semua Sumber Data</option>
            <option value={DataSource.REAL_OPEN_DATA}>Data Resmi</option>
            <option value={DataSource.SIMULATED_DUMMY}>Data Simulasi</option>
          </select>
        )}
      </search>

      {/* Ruang Kerja Master-Detail: Daftar TPS (7 kol) + Panel Rincian Aktif (5 kol) */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        {/* Antrean TPS (tersembunyi sementara di mobile bila layar detail aktif) */}
        <div
          className={`min-w-0 lg:col-span-7 ${mobileDetailOpen ? "hidden lg:block" : "block"}`}
        >
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="tps-table-caption"
            className="table-wrapper"
          >
            <table className="responsive-table">
              <caption id="tps-table-caption" className="sr-only">
                Daftar TPS Kota dan Kabupaten Bandung — pilih baris untuk membuka rincian
              </caption>
              <thead>
                <tr>
                  <th scope="col">TPS &amp; Lokasi</th>
                  <th
                    scope="col"
                    aria-sort={
                      sortBy === "volume"
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort("volume")}
                      className="inline-flex items-center gap-1 font-semibold hover:text-[#165249]"
                    >
                      <span>Volume</span>
                      <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={
                      sortBy === "percent"
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort("percent")}
                      className="inline-flex items-center gap-1 font-semibold hover:text-[#165249]"
                    >
                      <span>Kapasitas</span>
                      <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  {showTrustScore && (
                    <th
                      scope="col"
                      aria-sort={
                        sortBy === "trust"
                          ? sortDir === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                      }
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort("trust")}
                        className="inline-flex items-center gap-1 font-semibold hover:text-[#165249]"
                      >
                        <span>Skor</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((tps) => {
                  const cap = getCapacityInfo(tps.currentVolumeKg, tps.maxCapacityKg);
                  const isSelected = activeTps?.id === tps.id;
                  return (
                    <tr
                      key={tps.id}
                      data-selected={isSelected ? "true" : undefined}
                      onClick={() => selectTps(tps.id)}
                      className="cursor-pointer transition-colors duration-150 hover:bg-[#F6F8F6]"
                    >
                      <th scope="row" className="font-semibold text-[#142220]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectTps(tps.id);
                          }}
                          className="w-full text-left"
                        >
                          <span className="block font-bold text-[#142220]">{tps.name}</span>
                          <span className="mt-0.5 block font-mono text-xs font-normal text-[#485B57]">
                            {tps.code} — Kec. {tps.kecamatan}
                          </span>
                        </button>
                      </th>
                      <td data-label="Volume" className="tabular-nums text-[#142220]">
                        <span className="font-semibold">{formatKg(tps.currentVolumeKg)}</span>
                        <span className="block text-xs text-[#485B57]">
                          maks {formatKg(tps.maxCapacityKg)}
                        </span>
                      </td>
                      <td data-label="Kapasitas">
                        <div className="flex flex-col items-end gap-1.5 sm:items-start">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${cap.badgeClass}`}
                          >
                            <span>{cap.label}</span>
                            <span>{cap.percent}%</span>
                          </span>
                          <div
                            className="h-1.5 w-24 overflow-hidden rounded-full bg-[#E6F1EE]"
                            aria-hidden="true"
                          >
                            <AnimatedBar
                              percent={cap.percent}
                              color={cap.color}
                              className="rounded-full"
                            />
                          </div>
                        </div>
                      </td>
                      {showTrustScore && (
                        <td
                          data-label="Skor Kepercayaan"
                          className="font-mono font-semibold tabular-nums text-[#165249]"
                        >
                          {tps.trustScore}/100
                        </td>
                      )}
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={showTrustScore ? 4 : 3}
                      className="py-10 text-center text-sm text-[#485B57]"
                    >
                      <p>Tidak ada TPS yang cocok dengan filter pencarian.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setRegionFilter("ALL");
                          setSourceFilter("ALL");
                        }}
                        className="mt-3 inline-flex min-h-[44px] items-center rounded-md border border-[#165249] px-4 py-2 text-xs font-semibold text-[#165249] hover:bg-[#E6F1EE]"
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

        {/* Panel Rincian TPS Aktif (Sticky 5 kol di desktop, layar detail dengan tombol kembali di mobile) */}
        <aside
          aria-live="polite"
          className={`min-w-0 lg:sticky lg:top-20 lg:col-span-5 ${
            mobileDetailOpen ? "block" : "hidden lg:block"
          }`}
        >
          {activeTps ? (
            (() => {
              const cap = getCapacityInfo(activeTps.currentVolumeKg, activeTps.maxCapacityKg);
              const remainingKg = Math.max(0, activeTps.maxCapacityKg - activeTps.currentVolumeKg);
              return (
                <div className="overflow-hidden rounded-xl border border-[#CBD7D3] bg-white">
                  <div className="split-bar border-b border-[#CBD7D3] bg-[#EDF2EE] px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMobileDetailOpen(false)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#CBD7D3] bg-white px-2.5 text-xs font-semibold text-[#142220] lg:hidden"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Daftar</span>
                      </button>
                      <span className="font-mono text-xs font-semibold text-[#165249]">
                        Rincian {activeTps.code}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold tabular-nums ${cap.badgeClass}`}
                    >
                      {cap.label} {cap.percent}%
                    </span>
                  </div>

                  <div className="space-y-4 p-5">
                    <div>
                      <h2 className="text-xl font-bold leading-snug text-[#142220]">
                        {activeTps.name}
                      </h2>
                      <p className="mt-1 text-sm text-[#485B57]">{activeTps.address}</p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="split-bar text-xs text-[#485B57]">
                        <span>Keterisian saat ini</span>
                        <span className="font-mono font-semibold tabular-nums text-[#142220]">
                          {formatKg(activeTps.currentVolumeKg)} / {formatKg(activeTps.maxCapacityKg)}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6F1EE]">
                        <AnimatedBar
                          percent={cap.percent}
                          color={cap.color}
                          className="rounded-full"
                        />
                      </div>
                    </div>

                    <dl className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3] text-sm">
                      <div className="split-bar py-2.5">
                        <dt className="text-[#485B57]">Wilayah</dt>
                        <dd className="text-right font-medium text-[#142220]">
                          Kec. {activeTps.kecamatan} (
                          {activeTps.kabupatenKode === "32.73" ? "Kota Bandung" : "Kab. Bandung"})
                        </dd>
                      </div>
                      <div className="split-bar py-2.5">
                        <dt className="text-[#485B57]">Sisa Kapasitas</dt>
                        <dd className="font-mono font-semibold tabular-nums text-[#165249]">
                          {formatKg(remainingKg)}
                        </dd>
                      </div>
                      <div className="split-bar py-2.5">
                        <dt className="text-[#485B57]">Total Daur Ulang</dt>
                        <dd className="font-mono font-semibold tabular-nums text-[#142220]">
                          {formatKg(activeTps.recycledTotalKg)}
                        </dd>
                      </div>
                      {showTrustScore && (
                        <div className="split-bar py-2.5">
                          <dt className="text-[#485B57]">Skor Kepercayaan</dt>
                          <dd className="font-mono font-semibold tabular-nums text-[#165249]">
                            {activeTps.trustScore} / 100
                          </dd>
                        </div>
                      )}
                      {isSuperAdmin && (
                        <div className="split-bar py-2.5">
                          <dt className="text-[#485B57]">Sumber Data</dt>
                          <dd>
                            <DataSourceBadge source={activeTps.dataSource} />
                          </dd>
                        </div>
                      )}
                    </dl>

                    {/* Tindakan yang diizinkan tepat di dekat rincian status */}
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/peta?tab=tps&tps=${encodeURIComponent(activeTps.code)}`}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#165249] px-4 py-2 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#0F3E37] active:scale-[0.98]"
                      >
                        <Map className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Buka di Peta</span>
                      </Link>
                      {(isAdminTps || isSuperAdmin) && (
                        <Link
                          href={`/input-data?tps=${encodeURIComponent(activeTps.code)}`}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#B45309] px-4 py-2 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98]"
                        >
                          <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Catat Setoran</span>
                        </Link>
                      )}
                      {isPemantau && (
                        <Link
                          href="/peta?tab=truk"
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-4 py-2 text-xs font-semibold text-[#142220] hover:border-[#165249] hover:bg-[#E6F1EE]"
                        >
                          <Truck className="h-4 w-4 shrink-0 text-[#165249]" aria-hidden="true" />
                          <span>Antrean Truk</span>
                        </Link>
                      )}
                      {isWarga && (
                        <Link
                          href="/pelaporan"
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#B45309] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#92400E]"
                        >
                          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Laporkan Sampah</span>
                        </Link>
                      )}
                    </div>

                    {/* Kontak Cepat WhatsApp (ringkas dapat dibuka-tutup) */}
                    <details className="group border-t border-[#CBD7D3] pt-3">
                      <summary className="flex min-h-[40px] list-none items-center justify-between text-xs font-semibold text-[#165249]">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Kontak Cepat Posko WhatsApp</span>
                        </span>
                        <ChevronDown
                          className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
                          aria-hidden="true"
                        />
                      </summary>
                      <ul className="mt-2 divide-y divide-[#CBD7D3] text-xs">
                        {QUICK_CONTACTS.map((c) => (
                          <li key={c.phone} className="split-bar py-2">
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#142220]">{c.label}</p>
                              <p className="truncate text-[11px] text-[#485B57]">{c.desc}</p>
                            </div>
                            <a
                              href={`https://wa.me/${c.phone}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-[36px] shrink-0 items-center rounded-md border border-[#165249] px-2.5 text-[11px] font-semibold text-[#165249] hover:bg-[#E6F1EE]"
                            >
                              Chat WA
                            </a>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="rounded-xl border border-[#CBD7D3] bg-white p-6 text-center text-sm text-[#485B57]">
              Pilih TPS pada daftar untuk melihat rincian kapasitas dan tindakan operasional.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
