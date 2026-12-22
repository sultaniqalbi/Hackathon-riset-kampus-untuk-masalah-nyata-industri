import Link from "next/link";
import {
  Map,
  Truck,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";
import {
  ImageReveal,
  RollingNumber,
  ScrollReveal,
} from "@/components/motion/Primitives";
import { LANDING_FAQ_FIVE } from "@/features/chatbot/faq-data";
import { LiveAlertMapPreview } from "@/features/home/LiveAlertMapPreview";
import { OperationalPillars } from "@/features/home/OperationalPillars";
import { getLandingLiveData } from "@/lib/landing-data";

export const dynamic = "force-dynamic";

const ROLE_SUMMARIES = [
  {
    role: "Warga",
    scope:
      "Cek kapasitas TPS terdekat, kirim laporan sampah liar berfoto tanpa login, dan akses panduan AI Daur Ulang.",
  },
  {
    role: "Admin TPS",
    scope:
      "Catat setoran harian atau impor CSV, verifikasi laporan wilayah, serta pesan slot truk menuju TPA Sarimukti.",
  },
  {
    role: "Pemerintah (DLH/KLHK)",
    scope:
      "Pantau statistik lintas 431 kelurahan/desa, peringkat kinerja TPS, tindak lanjut laporan, dan ekspor PDF/CSV.",
  },
] as const;

export default async function LandingPage() {
  const live = await getLandingLiveData();

  const modules = [
    {
      href: "/peta",
      icon: Map,
      scope: `${live.stats.kelurahanCount} wilayah`,
      title: "Peta Geospasial",
      desc: "Pemetaan relasi TPS ke kelurahan, status kapasitas tiga warna beserta persentase, dan titik laporan sampah liar serta aliran sungai.",
      cta: "Buka peta",
    },
    {
      href: "/peta?tab=truk",
      icon: Truck,
      scope: `Kuota ${live.pillarTruck.maxPerSlot} truk/slot`,
      title: "Tracking Truk TPA",
      desc: "Jadwal slot keberangkatan armada menuju TPA Sarimukti lengkap dengan navigasi rute landai DEM yang terhubung langsung ke Google Maps.",
      cta: "Pantau antrean",
    },
    {
      href: "/rekomendasi-ai",
      icon: Sparkles,
      scope: "Deteksi & Estimasi",
      title: "AI Daur Ulang",
      desc: "Pindai foto atau pilih kategori sampah untuk melihat komposisi material dan rekomendasi produk olahan bernilai ekonomi.",
      cta: "Coba AI daur ulang",
    },
  ] as const;

  return (
    <div className="bg-[#F6F8F6] text-[#142220]">
      {/* 1. Hero Cleantech Editorial + Gentle Image Scale-In + Live Metric Strip */}
      <section className="surface-dark relative isolate overflow-hidden bg-[#0E2B26]">
        <ImageReveal immediate className="absolute inset-0 -z-20 h-full w-full">
          <img
            src="/images/hero-bandung-cleantech.jpg"
            alt="Fasilitas pemilahan sirkular modern dan armada angkut hijau pinus berlatar perbukitan Bandung"
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-right sm:object-center"
          />
        </ImageReveal>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0E2B26]/94 via-[#0E2B26]/74 to-[#0E2B26]/18"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0E2B26]/86 via-transparent to-transparent"
        />

        <div className="mx-auto max-w-[1280px] px-5 pt-16 pb-10 sm:px-6 sm:pt-20 sm:pb-12 lg:px-8 lg:pt-24 lg:pb-14">
          <div className="reveal-up max-w-2xl">
            <h1 className="display-title text-balance text-white">
              Pilah dan pantau sampah Bandung berbasis data geospasial
            </h1>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#E6F1EE] sm:text-lg">
              Platform pemantauan kapasitas TPS, pelaporan titik sampah liar, dan penjadwalan truk
              TPA Sarimukti bagi warga, petugas TPS, dan pemerintah daerah.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/peta"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98]"
              >
                <span>Buka Peta Geospasial</span>
                <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link
                href="/pelaporan"
                className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-white/40 bg-[#0E2B26]/55 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-[2px] transition-[transform,background-color] duration-100 hover:bg-white/15 active:scale-[0.98]"
              >
                Laporkan Sampah
              </Link>
            </div>
          </div>

          {/* Metric Strip — Terhubung Langsung ke Prisma Database (dengan fallback aman) */}
          <ScrollReveal delay={0.08}>
            <dl
              aria-label="Ringkasan cakupan data GeoSirkul"
              className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/15 bg-white/15 lg:mt-16 lg:grid-cols-4"
            >
              <div className="flex flex-col-reverse bg-[#0E2B26]/90 px-4 py-4 sm:px-5 sm:py-5">
                <dt className="mt-1 text-xs font-medium text-[#E6F1EE]">Kelurahan &amp; Desa Resmi</dt>
                <dd className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                  <RollingNumber value={live.stats.kelurahanCount} />
                </dd>
              </div>
              <div className="flex flex-col-reverse bg-[#0E2B26]/90 px-4 py-4 sm:px-5 sm:py-5">
                <dt className="mt-1 text-xs font-medium text-[#E6F1EE]">TPS Aktif Terpantau</dt>
                <dd className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                  <RollingNumber value={live.stats.tpsCount} />
                </dd>
              </div>
              <div className="flex flex-col-reverse bg-[#0E2B26]/90 px-4 py-4 sm:px-5 sm:py-5">
                <dt className="mt-1 text-xs font-medium text-[#E6F1EE]">Tonase Terkelola</dt>
                <dd className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                  <RollingNumber value={live.stats.recycledTotalTons} suffix=" ton" />
                </dd>
              </div>
              <div className="flex flex-col-reverse bg-[#0E2B26]/90 px-4 py-4 sm:px-5 sm:py-5">
                <dt className="mt-1 text-xs font-medium text-[#E6F1EE]">Skala Batas Wilayah</dt>
                <dd className="font-mono text-2xl font-bold tabular-nums tracking-[-0.02em] text-white sm:text-3xl">
                  1:1000
                </dd>
              </div>
            </dl>
          </ScrollReveal>
        </div>
      </section>

      {/* 2. Pratinjau Interaktif "Daftar Kerja & Rincian" (Data Live DB + Deep-Link ke Peta) */}
      <section
        aria-labelledby="queue-preview-heading"
        className="mx-auto max-w-[1280px] px-5 py-10 sm:px-6 lg:px-8 lg:py-14"
      >
        <ScrollReveal>
          <LiveAlertMapPreview cases={live.queueCases} />
        </ScrollReveal>
      </section>

      {/* 3. Konteks Lapangan TPS 3R & Pembagian Peran (Terpusat Vertikal + Gentle Scale-In) */}
      <section
        aria-labelledby="overview-heading"
        className="border-y border-[#CBD7D3] bg-white py-12 lg:py-16"
      >
        <div className="mx-auto grid max-w-[1280px] items-center gap-8 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="flex min-w-0 items-center justify-center lg:col-span-6">
            <figure className="w-full overflow-hidden rounded-xl border border-[#CBD7D3] bg-[#F6F8F6]">
              <ImageReveal>
                <img
                  src="/images/about-tps3r-sorting.jpg"
                  alt="Petugas TPS 3R memilah botol plastik PET di samping area pengomposan organik"
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover object-center"
                />
              </ImageReveal>
              <figcaption className="split-bar border-t border-[#CBD7D3] bg-white px-4 py-2.5 text-xs text-[#485B57]">
                <span className="truncate">Pemilahan plastik PET dan kompos organik TPS 3R</span>
                <span className="font-medium text-[#165249]">Bandung Raya</span>
              </figcaption>
            </figure>
          </div>

          <ScrollReveal className="min-w-0 lg:col-span-6">
            <h2 id="overview-heading" className="section-title text-balance text-[#142220]">
              Menyatukan pencatatan lapangan dari sumber hingga dinas
            </h2>
            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[#485B57]">
              Pengelolaan sampah perkotaan sering terhambat oleh pencatatan terpisah antara warga,
              petugas TPS, armada angkut, dan dinas lingkungan hidup. GeoSirkul menghubungkan
              seluruh alur kerja tersebut pada satu peta batas wilayah resmi Kota dan Kabupaten
              Bandung.
            </p>

            <dl className="mt-6 divide-y divide-[#CBD7D3] border-y border-[#CBD7D3]">
              {ROLE_SUMMARIES.map((item) => (
                <div key={item.role} className="grid gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                  <dt className="text-sm font-semibold text-[#165249] sm:col-span-4">{item.role}</dt>
                  <dd className="text-sm leading-relaxed text-[#485B57] sm:col-span-8">
                    {item.scope}
                  </dd>
                </div>
              ))}
            </dl>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Empat Pilar Operasional (Terhubung ke Top-3 TPS & Armada DB) */}
      <OperationalPillars pins={live.pillarPins} truck={live.pillarTruck} />

      {/* 5. Indeks 3 Modul Utama (Terbuka Berpemisah Garis Tipis) */}
      <section
        aria-labelledby="fitur-heading"
        className="border-y border-[#CBD7D3] bg-white py-12 lg:py-16"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8">
          <ScrollReveal className="pb-6">
            <h2 id="fitur-heading" className="section-title max-w-2xl text-balance text-[#142220]">
              Akses langsung modul operasional
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={0.05}>
            <div className="grid divide-y divide-[#CBD7D3] border-y border-[#CBD7D3] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
              {modules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    className="group flex min-w-0 flex-col justify-between py-6 transition-colors duration-150 hover:bg-[#F6F8F6] lg:px-6 lg:first:pl-0 lg:last:pr-0"
                  >
                    <div>
                      <div className="split-bar text-xs text-[#165249]">
                        <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span className="font-mono text-[#485B57]">{mod.scope}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-[#142220] group-hover:text-[#165249]">
                        {mod.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#485B57]">{mod.desc}</p>
                    </div>

                    <div className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#165249]">
                      <span>{mod.cta}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 6. Lima Pertanyaan Utama (Terbuka Berpemisah Garis Tipis) */}
      <section
        aria-labelledby="faq-landing-heading"
        className="mx-auto max-w-[1280px] px-5 pt-12 pb-2 sm:px-6 lg:px-8 lg:pt-16"
      >
        <ScrollReveal>
          <div className="split-bar pb-5">
            <h2 id="faq-landing-heading" className="section-title text-[#142220]">
              Pertanyaan yang sering diajukan
            </h2>
            <Link
              href="/faq"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold text-[#165249] transition-colors duration-150 hover:bg-[#E6F1EE]"
            >
              <span>Lihat semua FAQ</span>
              <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3]">
            {LANDING_FAQ_FIVE.map((item) => (
              <details key={item.id} className="group">
                <summary className="grid min-h-[58px] list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 text-left text-base font-semibold text-[#142220] transition-colors duration-150 hover:text-[#165249]">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-[#165249] transition-transform duration-150 group-open:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-[70ch] pb-5 text-sm leading-relaxed text-[#485B57]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
