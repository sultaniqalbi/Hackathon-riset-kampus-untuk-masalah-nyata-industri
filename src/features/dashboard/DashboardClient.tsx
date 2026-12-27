"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Role, DataSource } from "@prisma/client";
import {
  Map,
  Upload,
  ClipboardCheck,
  AlertTriangle,
  QrCode,
  Search,
  ArrowUpDown,
  Bell,
  Phone,
  ArrowRight,
  Truck,
  CheckCircle2,
  Clock,
  FileWarning,
  Recycle,
  Video,
  Navigation,
} from "lucide-react";
import { formatKg, getCapacityInfo, haversineKm } from "@/lib/geo/bandung-math";
import { AnimatedBar, RollingNumber, StaggerGroup, StaggerItem } from "@/components/motion/Primitives";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { DEFAULT_PAGE_SIZE, PaginationBar } from "@/components/ui/PaginationBar";
import { OfficialDataSection } from "./OfficialDataSection";

export interface DashboardTpsRow {
  id: string;
  code: string;
  name: string;
  address: string;
  kecamatan: string;
  kabupatenKode: string;
  lat: number;
  lng: number;
  currentVolumeKg: number;
  maxCapacityKg: number;
  recycledTotalKg: number;
  trustScore: number;
  dataSource: DataSource;
}

export interface DashboardMetrics {
  totalReports: number;
  pendingReports: number;
  overdueSlaReports: number;
  inProgressReports: number;
  doneReports: number;
  activeTrucks: number;
  myReportsTotal: number;
  myReportsInProgress: number;
  myReportsDone: number;
}

const ROLE_DISPLAY: Record<Role, string> = {
  ADMIN_TPS: "Admin TPS",
  PEMANTAU: "Pemerintah",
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
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [regionFilter, setRegionFilter] = useState<"ALL" | "32.73" | "32.04">("ALL");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | DataSource>("ALL");
  const [sortBy, setSortBy] = useState<"code" | "volume" | "percent" | "trust">("code");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>({
    lat: -6.9175,
    lng: 107.6191,
  });
  const [gpsActive, setGpsActive] = useState(false);
  const [showAllWargaTps, setShowAllWargaTps] = useState(false);

  function refreshGpsLocation() {
    if (typeof window === "undefined" || !("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsActive(true);
      },
      () => {
        // Fallback stays at Bandung center
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }

  useEffect(() => {
    if (role === Role.WARGA) {
      refreshGpsLocation();
    }
  }, [role]);

  // Silent real-time refresh every 15s + on tab focus (no indicator badge)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 15_000);
    const onVis = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [router]);
  const [notifState, setNotifState] = useState<"idle" | "granted" | "denied" | "unsupported">(() => {
    if (typeof window === "undefined") return "idle";
    if (!("Notification" in window)) return "unsupported";
    if (Notification.permission === "granted") return "granted";
    if (Notification.permission === "denied") return "denied";
    return "idle";
  });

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

  const scopedRows = useMemo(() => {
    const withDist = rows.map((r) => ({
      ...r,
      distanceKm: haversineKm(userCoords.lat, userCoords.lng, r.lat, r.lng),
    }));
    if (!isWarga || showAllWargaTps) return withDist;
    const sorted = [...withDist].sort((a, b) => a.distanceKm - b.distanceKm);
    const within8Km = sorted.filter((r) => r.distanceKm <= 8);
    return within8Km.length > 0 ? within8Km : sorted.slice(0, 3);
  }, [rows, userCoords, isWarga, showAllWargaTps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = scopedRows.filter((r) => {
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
      if (isWarga && sortBy === "code" && sortDir === "asc") {
        return a.distanceKm - b.distanceKm;
      }
      return a.code.localeCompare(b.code) * dir;
    });
  }, [scopedRows, query, regionFilter, sourceFilter, sortBy, sortDir, isWarga]);

  const totalVolume = rows.reduce((s, r) => s + r.currentVolumeKg, 0);
  const totalRecycled = rows.reduce((s, r) => s + r.recycledTotalKg, 0);
  const totalPages = Math.max(1, Math.ceil(filtered.length / DEFAULT_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedTps = useMemo(
    () => filtered.slice((safePage - 1) * DEFAULT_PAGE_SIZE, safePage * DEFAULT_PAGE_SIZE),
    [filtered, safePage]
  );

  const safeCount = rows.filter((r) => getCapacityInfo(r.currentVolumeKg, r.maxCapacityKg).status === "AMAN").length;
  const warnCount = rows.filter((r) => getCapacityInfo(r.currentVolumeKg, r.maxCapacityKg).status === "WASPADA").length;
  const criticalCount = rows.filter((r) => getCapacityInfo(r.currentVolumeKg, r.maxCapacityKg).status === "KRITIS").length;

  const primaryCta = isAdminTps || isSuperAdmin
    ? { href: "/input-data", label: "+ Catat Data Setoran" }
    : isPemantau
      ? { href: "/peta", label: "Lihat Peta Geospasial" }
      : { href: "/lapor-sampah", label: "+ Buat Laporan" };

  const quickActions = [
    {
      href: "/peta",
      title: "Peta Geospasial",
      desc: "Pantau status kapasitas TPS, poligon kelurahan, dan titik sampah liar.",
      icon: Map,
      show: true,
    },
    {
      href: "/input-data",
      title: "Input Data Setoran",
      desc: "Catat setoran harian TPS wajib disertai bukti foto berstempel koordinat.",
      icon: Upload,
      show: isAdminTps || isSuperAdmin,
    },
    {
      href: "/cctv",
      title: "CCTV AI 24 Jam",
      desc: "Pantau deteksi kepenuhan YOLOv8, peringatan penuh, & saran pengalihan TPS.",
      icon: Video,
      show: isAdminTps || isPemantau || isSuperAdmin,
    },
    {
      href: "/histori-truk",
      title: "Histori & QR Truk",
      desc: "Cetak QR statis lokasi dan pantau log akumulatif scan sopir truk.",
      icon: QrCode,
      show: isAdminTps || isPemantau || isSuperAdmin,
    },
    {
      href: "/laporan",
      title: isAdminTps ? "Terima Laporan Masuk" : "Laporan & Peringkat",
      desc: isAdminTps
        ? "Verifikasi dan tindak lanjuti laporan sampah liar dari warga."
        : "Verifikasi laporan warga masuk dan ekspor peringkat TPS.",
      icon: ClipboardCheck,
      show: isPemantau || isAdminTps || isSuperAdmin,
    },
    {
      href: "/lapor-sampah",
      title: "Lapor Sampah Liar",
      desc: "Laporkan titik sampah liar atau sungai disertai bukti foto.",
      icon: AlertTriangle,
      show: isWarga || isSuperAdmin,
    },
    {
      href: "/peta?tab=truk",
      title: "Rute & Slot TPA",
      desc: "Cek rute landai menuju TPA Sarimukti dan kondisi jalur.",
      icon: Truck,
      show: isAdminTps || isPemantau || isSuperAdmin,
    },
    {
      href: "/rekomendasi-ai",
      title: "AI Daur Ulang",
      desc: "Unggah foto atau pilih jenis sampah untuk rekomendasi olahan lokal.",
      icon: Recycle,
      show: isWarga || isSuperAdmin,
    },
  ].filter((item) => item.show);

  const tableColSpan = 4 + (showTrustScore ? 1 : 0) + (isSuperAdmin ? 1 : 0);

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Peringatan SLA > 2x24 Jam untuk Admin & Pemerintah */}
      {!isWarga && metrics.overdueSlaReports > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="font-bold">
              Peringatan SLA (2×24 Jam): {metrics.overdueSlaReports} laporan warga melewati batas 48 jam dan belum ditanggapi!
            </span>
          </div>
          <Link
            href="/laporan"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#B91C1C] px-3.5 py-1.5 text-xs font-bold text-white transition-colors duration-150 hover:bg-[#991B1B]"
          >
            Tindak Lanjuti Sekarang
          </Link>
        </div>
      )}

      {/* Real-Time Notification Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D97706]/30 bg-[#FEF3C7]/60 px-4 py-3 text-sm text-[#1B2A28]">
        <div className="flex items-center gap-2.5">
          <Bell className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
          <span className="font-medium">
            {notifState === "granted"
              ? "Notifikasi real-time aktif untuk pembaruan status TPS & laporan masuk."
              : notifState === "denied"
                ? "Notifikasi browser diblokir. Aktifkan izin notifikasi melalui pengaturan browser bila diperlukan."
                : notifState === "unsupported"
                  ? "Perangkat ini tidak mendukung notifikasi browser."
                  : `Ada ${criticalCount} TPS kritis & ${metrics.pendingReports} laporan menunggu verifikasi.`}
          </span>
        </div>
        {notifState === "idle" && (
          <button
            type="button"
            onClick={requestNotif}
            className="btn-tactile inline-flex min-h-[44px] items-center rounded-lg bg-[#D97706] px-3.5 py-1.5 text-xs font-bold text-[#1B2A28] hover:bg-[#C76C06]"
          >
            Aktifkan Notifikasi
          </button>
        )}
      </div>

      {/* Hero Welcome Banner */}
      <section className="surface-dark rounded-xl bg-[#1D5C53] p-5 text-white lg:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-balance text-2xl font-extrabold tracking-tight text-white lg:text-3xl">
              Selamat Datang,{" "}
              {userName.toLowerCase().startsWith(ROLE_DISPLAY[role].toLowerCase())
                ? userName
                : `${ROLE_DISPLAY[role]} ${userName}`}
              !
            </h1>
            <p className="max-w-[60ch] text-sm text-[#E6F2EF]">
              {isWarga
                ? showAllWargaTps
                  ? `Menampilkan seluruh ${rows.length} TPS aktif di Bandung Raya dan laporan titik sampah liar.`
                  : `Menampilkan ${scopedRows.length} TPS terdekat (batas ≤ 8 km${gpsActive ? " dari lokasi GPS Anda" : " dari pusat Bandung"}).`
                : `Ringkasan operasional hari ini: ${rows.length} TPS terpantau, ${kelurahanCount} kelurahan/desa terpetakan, dan ${metrics.pendingReports} laporan baru menunggu tindak lanjut.`}
            </p>
          </div>
          <Link
            href={primaryCta.href}
            className="btn-tactile inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
          >
            <span>{primaryCta.label}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Hairline-Divided KPI Summary Strip */}
      {isWarga ? (
        <dl aria-label="Ringkasan statistik Anda" className="grid grid-cols-2 overflow-hidden rounded-xl border border-[#D1DDD9] bg-white lg:grid-cols-4 lg:divide-x lg:divide-[#D1DDD9]">
          <div className="min-w-0 border-r border-b border-[#D1DDD9] p-3.5 sm:p-4 lg:border-r-0 lg:border-b-0 lg:p-5">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-[#4B5E5B]">
              <span className="truncate">Laporan Saya</span>
              <FileWarning className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            </dt>
            <dd className="mt-1.5 text-xl font-extrabold text-[#1B2A28] sm:text-2xl lg:text-3xl">
              <RollingNumber value={metrics.myReportsTotal} />
            </dd>
            <div className="mt-0.5 text-[11px] text-[#4B5E5B]">Total laporan terkirim</div>
          </div>
          <div className="min-w-0 border-b border-[#D1DDD9] p-3.5 sm:p-4 lg:border-b-0 lg:p-5">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-[#4B5E5B]">
              <span className="truncate">Diproses</span>
              <Clock className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
            </dt>
            <dd className="mt-1.5 text-xl font-extrabold text-[#B45309] sm:text-2xl lg:text-3xl">
              <RollingNumber value={metrics.myReportsInProgress} />
            </dd>
            <div className="mt-0.5 text-[11px] text-[#4B5E5B]">Sedang ditindaklanjuti</div>
          </div>
          <div className="min-w-0 border-r border-[#D1DDD9] p-3.5 sm:p-4 lg:border-r-0 lg:p-5">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-[#4B5E5B]">
              <span className="truncate">Selesai</span>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            </dt>
            <dd className="mt-1.5 text-xl font-extrabold text-[#1D5C53] sm:text-2xl lg:text-3xl">
              <RollingNumber value={metrics.myReportsDone} />
            </dd>
            <div className="mt-0.5 text-[11px] text-[#4B5E5B]">Telah ditangani petugas</div>
          </div>
          <div className="min-w-0 p-3.5 sm:p-4 lg:p-5">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-[#4B5E5B]">
              <span className="truncate">Daur Ulang Kota</span>
              <Recycle className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            </dt>
            <dd className="mt-1.5 text-xl font-extrabold tabular-nums text-[#1B2A28] sm:text-2xl lg:text-3xl">
              {formatKg(totalRecycled)}
            </dd>
            <div className="mt-0.5 text-[11px] text-[#4B5E5B]">Akumulasi TPS terkelola</div>
          </div>
        </dl>
      ) : (
        <dl aria-label="Ringkasan statistik operasional" className="grid grid-cols-2 overflow-hidden rounded-xl border border-[#D1DDD9] bg-white lg:grid-cols-4 lg:divide-x lg:divide-[#D1DDD9]">
          <div className="min-w-0 border-r border-b border-[#D1DDD9] p-3.5 sm:p-4 lg:border-r-0 lg:border-b-0 lg:p-5">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-[#4B5E5B]">
              <span className="truncate">Total Laporan Masuk</span>
              <ClipboardCheck className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            </dt>
            <dd className="mt-1.5 text-xl font-extrabold text-[#1B2A28] sm:text-2xl lg:text-3xl">
              <RollingNumber value={metrics.totalReports} />
            </dd>
            <div className="mt-0.5 text-[11px] text-[#1D5C53]">{metrics.doneReports} selesai ditangani</div>
          </div>
          <div className="min-w-0 border-b border-[#D1DDD9] p-3.5 sm:p-4 lg:border-b-0 lg:p-5">
            <dt className="text-xs font-medium text-[#4B5E5B]">Status TPS</dt>
            <dd className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold">
              <span className="rounded-md bg-[#E6F2EF] px-2 py-1 text-[#1D5C53] tabular-nums">Aman {safeCount}</span>
              <span className="rounded-md bg-[#FEF3C7] px-2 py-1 text-[#B45309] tabular-nums">Waspada {warnCount}</span>
              <span className="rounded-md bg-[#FEF2F2] px-2 py-1 text-[#B91C1C] tabular-nums">Penuh {criticalCount}</span>
            </dd>
            <div className="mt-1.5 text-[11px] text-[#4B5E5B]">Total {rows.length} TPS terdata</div>
          </div>
          <div className="min-w-0 border-r border-[#D1DDD9] p-3.5 sm:p-4 lg:border-r-0 lg:p-5">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-[#4B5E5B]">
              <span className="truncate">Tiket Truk Aktif</span>
              <Truck className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
            </dt>
            <dd className="mt-1.5 text-xl font-extrabold text-[#1B2A28] sm:text-2xl lg:text-3xl">
              <RollingNumber value={metrics.activeTrucks} />
            </dd>
            <div className="mt-0.5 text-[11px] text-[#4B5E5B]">Menuju TPA Sarimukti</div>
          </div>
          <div className="min-w-0 p-3.5 sm:p-4 lg:p-5">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-[#4B5E5B]">
              <span className="truncate">Menunggu Verifikasi</span>
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
            </dt>
            <dd className="mt-1.5 text-xl font-extrabold text-[#B91C1C] sm:text-2xl lg:text-3xl">
              <RollingNumber value={metrics.pendingReports} />
            </dd>
            <div className="mt-0.5 text-[11px] text-[#4B5E5B]">Laporan status BARU</div>
          </div>
        </dl>
      )}

      {/* Mobile 2x2 Thumb-Friendly Menu Grid (semua modul role tampil tanpa terpotong) */}
      <section aria-label="Menu utama" className="grid grid-cols-2 gap-3 lg:hidden">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-[108px] flex-col justify-between rounded-2xl border border-[#D1DDD9] bg-white p-4 transition active:scale-[0.99] hover:border-[#1D5C53]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2EF] text-[#1D5C53]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="mt-3 text-sm font-bold leading-snug text-[#1B2A28]">{item.title}</span>
            </Link>
          );
        })}
      </section>

      {/* Desktop 3-Col Quick Action Grid */}
      <StaggerGroup className="hidden gap-4 lg:grid lg:grid-cols-3">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <StaggerItem key={item.href}>
              <Link
                href={item.href}
                className="group flex h-full flex-col justify-between rounded-xl border border-[#D1DDD9] bg-white p-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#1D5C53] hover:shadow-md"
              >
                <div className="space-y-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F2EF] text-[#1D5C53] transition group-hover:bg-[#1D5C53] group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#1B2A28]">{item.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#4B5E5B]">{item.desc}</p>
                  </div>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D5C53]">
                  <span>Buka Modul</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerGroup>

      {/* Mobile Operational Summary + Quick Contacts */}
      <div className="grid gap-3 lg:hidden">
        <section className="rounded-2xl border border-[#D1DDD9] bg-white p-4">
          <h2 className="text-sm font-bold text-[#1B2A28]">Ringkasan Hari Ini</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#F9FBF9] p-3">
              <div className="text-[#4B5E5B]">Total Volume TPS</div>
              <div className="mt-1 text-base font-extrabold tabular-nums text-[#1B2A28]">{formatKg(totalVolume)}</div>
            </div>
            <div className="rounded-xl bg-[#F9FBF9] p-3">
              <div className="text-[#4B5E5B]">Kelurahan Resmi</div>
              <div className="mt-1 text-base font-extrabold tabular-nums text-[#1D5C53]">{kelurahanCount}</div>
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-[#D1DDD9] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1B2A28]">Kontak Cepat WhatsApp</h2>
            <DataSourceTag source="Nomor Demo Privasi" date="Placeholder" kind="SIMULASI" compact />
          </div>
          <div className="divide-y divide-[#D1DDD9]">
            {QUICK_CONTACTS.map((c) => (
              <div key={c.phone} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#1B2A28]">{c.label}</p>
                  <p className="truncate text-[11px] text-[#4B5E5B]">{c.desc}</p>
                </div>
                <a
                  href={`https://wa.me/${c.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[#1D5C53] px-3 text-[11px] font-bold text-white hover:bg-[#15453E]"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chat WA</span>
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Filter & Pencarian Tabel TPS */}
      <search className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D1DDD9] bg-white p-4">
        <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
          <label htmlFor="tps-search" className="sr-only">Cari nama TPS, alamat, atau kecamatan</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
          <input
            id="tps-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama TPS, alamat, atau kecamatan..."
            className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white pl-9 pr-3 text-sm text-[#1B2A28]"
          />
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <label htmlFor="region-filter" className="sr-only">Filter Wilayah</label>
          <select
            id="region-filter"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as "ALL" | "32.73" | "32.04")}
            className="min-h-[44px] w-full max-w-full rounded-lg border border-[#D1DDD9] bg-white px-3 text-sm text-[#1B2A28] sm:w-auto"
          >
            <option value="ALL">Semua Wilayah (Bandung Raya)</option>
            <option value="32.73">Kota Bandung (32.73)</option>
            <option value="32.04">Kabupaten Bandung (32.04)</option>
          </select>

          {isWarga && (
            <>
              <button
                type="button"
                onClick={refreshGpsLocation}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D5C53] bg-white px-3 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{gpsActive ? "Perbarui GPS" : "Gunakan Lokasi Saya"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAllWargaTps((v) => !v)}
                className={
                  showAllWargaTps
                    ? "inline-flex min-h-[44px] items-center rounded-lg bg-[#D97706] px-3 text-xs font-bold text-[#1B2A28] hover:bg-[#C76C06]"
                    : "inline-flex min-h-[44px] items-center rounded-lg border border-[#D1DDD9] bg-white px-3 text-xs font-bold text-[#1B2A28] hover:bg-[#F9FBF9]"
                }
              >
                {showAllWargaTps ? "Fokus Terdekat (≤8 km)" : "Tampilkan Semua"}
              </button>
            </>
          )}

          {isSuperAdmin && (
            <select
              aria-label="Filter Sumber Data"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as "ALL" | DataSource)}
              className="min-h-[44px] w-full max-w-full rounded-lg border border-[#D1DDD9] bg-white px-3 text-sm text-[#1B2A28] sm:w-auto"
            >
              <option value="ALL">Semua Sumber Data</option>
              <option value={DataSource.REAL_OPEN_DATA}>Data Resmi</option>
            </select>
          )}
        </div>
      </search>

      {/* Tabel TPS Responsif */}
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
            {pagedTps.map((tps) => {
              const cap = getCapacityInfo(tps.currentVolumeKg, tps.maxCapacityKg);
              return (
                <tr key={tps.id} className="hover:bg-[#F9FBF9]">
                  <th scope="row" className="font-bold text-[#1B2A28]">
                    <div>{tps.name}</div>
                    <div className="font-mono text-xs font-normal text-[#4B5E5B]">
                      {tps.code} · Kec. {tps.kecamatan}
                      {isWarga ? ` · ${tps.distanceKm.toFixed(1)} km` : ""}
                    </div>
                  </th>
                  <td data-label="Alamat" className="max-w-xs text-[#4B5E5B]">{tps.address}</td>
                  <td data-label="Volume Terkini" className="tabular-nums font-semibold text-[#1B2A28]">
                    <div className="min-w-0">
                      <div>{formatKg(tps.currentVolumeKg)}</div>
                      <div className="text-xs font-normal text-[#4B5E5B]">dari {formatKg(tps.maxCapacityKg)}</div>
                    </div>
                  </td>
                  <td data-label="Status Kapasitas">
                    <div className="flex flex-col items-end gap-1.5 sm:items-start">
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${cap.badgeClass}`}>
                        <span>{cap.label}</span>
                        <span className="tabular-nums">({cap.percent}%)</span>
                      </span>
                      <div className="h-1.5 w-28 overflow-hidden rounded-sm bg-[#E6F2EF]" aria-hidden="true">
                        <AnimatedBar percent={cap.percent} color={cap.color} className="rounded-sm" />
                      </div>
                    </div>
                  </td>
                  {showTrustScore && (
                    <td data-label="Skor Kepercayaan" className="tabular-nums font-bold text-[#1D5C53]">
                      {tps.trustScore} / 100
                    </td>
                  )}
                  {isSuperAdmin && (
                    <td data-label="Wilayah">
                      <span className="font-mono text-xs text-[#4B5E5B]">
                        {tps.kabupatenKode === "32.73" ? "Kota Bandung (32.73)" : "Kab. Bandung (32.04)"}
                      </span>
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

      <PaginationBar
        page={safePage}
        totalItems={filtered.length}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={setPage}
        itemLabel="TPS"
      />

      {/* Bagian Grafik & Statistik Resmi 100% Bandung Raya */}
      {(role === Role.SUPER_ADMIN || role === Role.PEMANTAU) && (
        <>
          <DataSourceTag
            source="Tabel TPS Operasional GeoSirkul (Koordinat DLH Kota & Kab. Bandung)"
            date="Real-time DB"
            kind="REAL_OPEN_DATA"
          />
          <OfficialDataSection />
        </>
      )}
    </div>
  );
}
