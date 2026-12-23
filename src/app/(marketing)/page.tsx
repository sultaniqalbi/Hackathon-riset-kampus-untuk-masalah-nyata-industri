import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  Cpu,
  Leaf,
  MapPin,
  MessageSquareWarning,
  Play,
  Trash2,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LANDING_FAQ_FIVE } from "@/features/chatbot/faq-data";
import {
  KOTA_BANDUNG_2025_SUMMARY,
  OFFICIAL_SOURCES,
  REGIONAL_TPA_SPECS,
} from "@/lib/data/official-bandung-waste";
import kotaPenangananSnapshot from "@/lib/data/kota-bandung-penanganan-bulanan.json";
import { getCapacityInfo } from "@/lib/geo/bandung-math";
import { LandingHeroParallax } from "@/features/home/LandingHeroParallax";
import {
  LandingGisShowcase,
  type ShowcaseTpsItem,
} from "@/features/home/LandingGisShowcase";
import {
  LandingDataTransparency,
  type MonthlyHandlingPoint,
} from "@/features/home/LandingDataTransparency";
import { HoverFaqList } from "@/features/home/HoverFaqList";
import {
  ImageReveal,
  RollingNumber,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/Primitives";

export const dynamic = "force-dynamic";

/**
 * Path aset foto editorial Landing Page.
 * Anda dapat mengganti file gambar di public/images/ secara manual kapan saja
 * dengan mempertahankan nama file yang sama.
 */
const LANDING_MEDIA = {
  heroPhoto: "/images/landing-hero-bandung.jpg",
  whyWorkerPhoto: "/images/landing-why-worker.jpg",
} as const;

const WHY_FEATURES = [
  {
    title: "AI Pendeteksi & Daur Ulang Objek Sampah",
    desc: "Deteksi komposisi tumpukan sampah tiap TPS dan cek estimasi nilai ekonomi daur ulangnya.",
    href: "/rekomendasi-ai",
    icon: Cpu,
  },
  {
    title: "Monitoring TPS & Wilayah",
    desc: "Pantau kondisi kapasitas 157 TPS dan 431 kelurahan/desa Bandung Raya secara real-time di peta.",
    href: "/peta",
    icon: MapPin,
  },
  {
    title: "Jadwal Pengangkutan",
    desc: "Lihat slot jadwal pengangkutan dan arus ritase armada TPS menuju TPA Regional Sarimukti.",
    href: "/peta?tab=truk",
    icon: CalendarClock,
  },
  {
    title: "Pelaporan Masyarakat",
    desc: "Sampaikan laporan tumpukan sampah liar berfoto dengan mudah dan pantau tindak lanjutnya.",
    href: "/lapor-sampah",
    icon: MessageSquareWarning,
  },
] as const;

const MONTH_ORDER = [
  { key: "JANUARI", short: "Jan" },
  { key: "FEBRUARI", short: "Feb" },
  { key: "MARET", short: "Mar" },
  { key: "APRIL", short: "Apr" },
  { key: "MEI", short: "Mei" },
  { key: "JUNI", short: "Jun" },
  { key: "JULI", short: "Jul" },
  { key: "AGUSTUS", short: "Agu" },
  { key: "SEPTEMBER", short: "Sep" },
  { key: "OKTOBER", short: "Okt" },
  { key: "NOVEMBER", short: "Nov" },
  { key: "DESEMBER", short: "Des" },
] as const;

function buildMonthly2025Data(): MonthlyHandlingPoint[] {
  const rows = (kotaPenangananSnapshot?.data ?? []).filter((r) => r.tahun === 2025);
  const byMonth = new Map<string, number>();
  for (const row of rows) {
    const k = String(row.bulan || "").toUpperCase();
    byMonth.set(k, Number(row.jumlah_sampah || 0));
  }
  return MONTH_ORDER.map((m) => ({
    month: m.key.charAt(0) + m.key.slice(1).toLowerCase(),
    shortLabel: m.short,
    ton: byMonth.get(m.key) ?? 0,
  })).filter((m) => m.ton > 0);
}

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }

  let tpsCount = 157;
  let kelurahanCount = 431;
  let initialTps: ShowcaseTpsItem[] = [];

  try {
    const [dbTpsCount, dbKelCount, tpsRows] = await Promise.all([
      prisma.tps.count(),
      prisma.kelurahan.count(),
      prisma.tps.findMany({
        take: 36,
        orderBy: [{ currentVolumeKg: "desc" }, { code: "asc" }],
        select: {
          id: true,
          code: true,
          name: true,
          kecamatan: true,
          lat: true,
          lng: true,
          currentVolumeKg: true,
          maxCapacityKg: true,
        },
      }),
    ]);

    if (dbTpsCount > 0) tpsCount = dbTpsCount;
    if (dbKelCount > 0) kelurahanCount = dbKelCount;

    initialTps = tpsRows.map((row) => {
      const cap = getCapacityInfo(row.currentVolumeKg, row.maxCapacityKg);
      const statusLabel =
        cap.status === "KRITIS" ? "Kritis" : cap.status === "WASPADA" ? "Waspada" : "Aman";
      const color =
        statusLabel === "Kritis" ? "#B91C1C" : statusLabel === "Waspada" ? "#B45309" : "#1D5C53";
      return {
        id: row.id,
        code: row.code,
        name: row.name,
        kecamatan: row.kecamatan,
        lat: row.lat,
        lng: row.lng,
        statusLabel,
        color,
      };
    });
  } catch {
    // Fallback aman bila koneksi database lokal sedang tidak aktif
  }

  const monthly2025 = buildMonthly2025Data();

  return (
    <div className="bg-[#F9FBF9] text-[#1B2A28]">
      {/* B. HERO — EDITORIAL SPLIT / PHOTO-LED */}
      <section
        id="hero-section"
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden pt-28 pb-24 sm:pt-32 sm:pb-28 lg:pt-36 lg:pb-32"
      >
        <LandingHeroParallax
          src={LANDING_MEDIA.heroPhoto}
          alt="Pemandangan Gedung Sate dan pepohonan hijau Kota Bandung pada pagi hari"
        />

        {/* Scrim lembut sisi kiri agar teks utama kontras tinggi tanpa kotak mengambang */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#F9FBF9] via-[#F9FBF9]/92 via-[48%] to-[#F9FBF9]/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-[#F9FBF9] to-transparent"
        />

        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <h1
              id="hero-heading"
              className="text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#1B2A28] sm:text-5xl lg:text-[3.15rem]"
            >
              Satu Peta, Seribu Manfaat, untuk Bandung Bebas Sampah
            </h1>
            <p className="max-w-[50ch] text-base leading-relaxed text-[#4B5E5B] sm:text-lg">
              Pantau dan kelola sampah di Bandung Raya melalui teknologi GIS dan AI untuk
              lingkungan yang lebih bersih dan berkelanjutan.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/peta"
                className="btn-tactile group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D97706] px-6 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
              >
                <span>Jelajahi Peta</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <a
                href="#tentang-kami"
                className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full px-2 text-sm font-bold text-[#1B2A28] transition-colors duration-150 hover:text-[#1D5C53]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D5C53] text-white transition-transform duration-150 group-hover:scale-105">
                  <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" aria-hidden="true" />
                </span>
                <span>Pelajari Lebih Lanjut</span>
              </a>
            </div>
          </div>
        </div>

        {/* Sentinel untuk transisi Navbar transparan -> solid #F8F9FA setelah akhir Hero */}
        <div id="hero-scroll-sentinel" aria-hidden="true" className="absolute right-0 bottom-0 left-0 h-1" />
      </section>

      {/* C. OFFICIAL STATISTICS STRIP (100% Data Aktual — Menjembatani Dasar Hero) */}
      <section
        aria-label="Statistik resmi pengelolaan sampah Bandung Raya"
        className="relative z-10 mx-auto -mt-12 max-w-[1280px] px-4 sm:px-6 lg:px-8"
      >
        <ScrollReveal>
          <dl className="grid grid-cols-2 divide-y divide-[#D1DDD9] overflow-hidden rounded-xl border border-[#D1DDD9] bg-white shadow-sm lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="flex items-start gap-3.5 border-r border-[#D1DDD9] p-5 sm:p-6 lg:border-r-0">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dd className="text-2xl font-extrabold tracking-[-0.02em] text-[#1B2A28] sm:text-3xl">
                  <RollingNumber value={tpsCount} />
                </dd>
                <dt className="mt-0.5 text-xs font-semibold text-[#4B5E5B]">Total TPS</dt>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-5 sm:p-6">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dd className="text-2xl font-extrabold tracking-[-0.02em] text-[#1B2A28] sm:text-3xl">
                  <RollingNumber value={kelurahanCount} />
                </dd>
                <dt className="mt-0.5 text-xs font-semibold text-[#4B5E5B]">
                  Kelurahan &amp; Desa Terpantau
                </dt>
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-r border-[#D1DDD9] p-5 sm:p-6 lg:border-r-0">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dd className="text-2xl font-extrabold tracking-[-0.02em] text-[#1B2A28] sm:text-3xl">
                  <RollingNumber value={KOTA_BANDUNG_2025_SUMMARY.avgDailyTonPerDay} decimals={1} />
                  <span className="ml-1 text-xs font-bold text-[#4B5E5B]">t/hr</span>
                </dd>
                <dt className="mt-0.5 text-xs font-semibold text-[#4B5E5B]">
                  Timbulan Sampah (DLH 2025)
                </dt>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-5 sm:p-6">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
                <Leaf className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dd className="text-2xl font-extrabold tracking-[-0.02em] text-[#1D5C53] sm:text-3xl">
                  <RollingNumber
                    value={KOTA_BANDUNG_2025_SUMMARY.managedPercent}
                    decimals={1}
                    suffix="%"
                  />
                </dd>
                <dt className="mt-0.5 text-xs font-semibold text-[#4B5E5B]">
                  Terkelola · {REGIONAL_TPA_SPECS.length} TPA Regional
                </dt>
              </div>
            </div>
          </dl>
        </ScrollReveal>
      </section>

      {/* D. MENGAPA GEOSIRKUL? — ASYMMETRIC 3-COLUMN EDITORIAL LAYOUT */}
      <section
        id="tentang-kami"
        aria-labelledby="mengapa-heading"
        className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Kolom Kiri (3 kol): Headline + Deskripsi + CTA Pill */}
          <ScrollReveal className="space-y-4 lg:col-span-3">
            <h2 id="mengapa-heading" className="section-title text-[#1B2A28]">
              Mengapa GeoSirkul?
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5E5B]">
              Pengelolaan sampah yang belum optimal berdampak langsung pada lingkungan kita.
              GeoSirkul hadir sebagai solusi dengan informasi geospasial real-time dan transparan
              dari TPS hingga TPA.
            </p>
            <div className="pt-2">
              <a
                href="#kredibilitas-data"
                className="btn-tactile group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#1D5C53] px-6 text-sm font-bold text-white hover:bg-[#15453E]"
              >
                <span>Tentang Lebih Lanjut</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </ScrollReveal>

          {/* Kolom Tengah (5 kol): Foto Aktivitas Pengelolaan Sampah */}
          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-white shadow-xs">
              <ImageReveal>
                <Image
                  src={LANDING_MEDIA.whyWorkerPhoto}
                  alt="Petugas kebersihan Bandung mengelola pengangkutan kontainer sampah ke armada truk"
                  width={900}
                  height={620}
                  className="aspect-[16/11] w-full object-cover"
                />
              </ImageReveal>
            </figure>
          </div>

          {/* Kolom Kanan (4 kol): 4 Fitur Utama Tanpa Kartu Berlebihan */}
          <StaggerGroup className="lg:col-span-4">
            <ul className="divide-y divide-[#D1DDD9]">
              {WHY_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <li key={feat.title} className="py-4 first:pt-0 last:pb-0">
                    <StaggerItem>
                      <Link
                        href={feat.href}
                        className="group flex items-start gap-3.5 rounded-lg p-1.5 -m-1.5 transition-colors duration-150 hover:bg-[#E6F2EF]/50"
                      >
                        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53] transition-colors duration-150 group-hover:bg-[#1D5C53] group-hover:text-white">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#1B2A28] group-hover:text-[#1D5C53]">
                            {feat.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#4B5E5B]">{feat.desc}</p>
                        </div>
                      </Link>
                    </StaggerItem>
                  </li>
                );
              })}
            </ul>
          </StaggerGroup>
        </div>
      </section>

      {/* E. GIS SHOWCASE — MAIN VISUAL SECTION (MAP-FIRST EXPERIENCE) */}
      <section
        id="panduan"
        aria-labelledby="peta-showcase-heading"
        className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6 lg:px-8 lg:py-8"
      >
        <ScrollReveal>
          <LandingGisShowcase initialTps={initialTps} />
        </ScrollReveal>
      </section>

      {/* F. DATA & TRANSPARANSI (100% OPEN DATA RESMI) */}
      <section
        id="kredibilitas-data"
        aria-labelledby="kredibilitas-heading"
        className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <ScrollReveal>
          <LandingDataTransparency
            monthly2025={monthly2025}
            avgDailyTon={KOTA_BANDUNG_2025_SUMMARY.avgDailyTonPerDay}
            managedPercent={KOTA_BANDUNG_2025_SUMMARY.managedPercent}
            sources={OFFICIAL_SOURCES}
          />
        </ScrollReveal>
      </section>

      {/* G. FAQ — EXPANDABLE ACCORDION (2 KOLOM RINGAN, KONTEN EXISTING) */}
      <section
        id="faq-beranda"
        aria-labelledby="faq-heading"
        className="border-t border-[#D1DDD9] bg-white py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="faq-heading" className="section-title text-[#1B2A28]">
                Pertanyaan yang Sering Diajukan
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5E5B]">
                Temukan jawaban atas pertanyaan seputar layanan dan informasi GeoSirkul.
              </p>
            </div>
            <Link
              href="/faq"
              className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-[#1D5C53] transition-colors duration-150 hover:text-[#15453E]"
            >
              <span>Lihat Semua FAQ</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <HoverFaqList items={LANDING_FAQ_FIVE} columns={2} />
        </div>
      </section>
    </div>
  );
}
