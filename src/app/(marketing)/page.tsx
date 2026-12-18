import Link from "next/link";
import {
  Map,
  ShieldCheck,
  Truck,
  ShoppingBag,
  Users,
  ChevronRight,
  ArrowUpRight,
  ChevronDown,
  Layers,
  Mountain,
} from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import { LANDING_FAQ_FIVE } from "@/features/chatbot/faq-data";

const FEATURES = [
  {
    num: "01",
    icon: Map,
    title: "Peta Geospasial & Kontur Lereng",
    desc: "Batas asli 431 kelurahan/desa Kota & Kab. Bandung, status 3 warna, kontur DEM, serta rekomendasi rute paling landai.",
    href: "/peta",
    cta: "Jelajahi Peta",
  },
  {
    num: "02",
    icon: Truck,
    title: "Ticketing Truk TPS–TPA",
    desc: "Booking slot 30 menit ke TPA Sarimukti dan pembaruan status kendala lapangan secara real-time untuk mencegah antrean macet.",
    href: "/peta",
    cta: "Lihat Antrean TPA",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "Dashboard 4 Role & Laporan",
    desc: "Tampilan khusus Warga, Admin TPS, Pemantau KLHK/DLH, hingga Super Admin lengkap dengan ekspor PDF dan CSV.",
    href: "/dashboard",
    cta: "Akses Dashboard",
  },
  {
    num: "04",
    icon: ShoppingBag,
    title: "Marketplace & AI Daur Ulang",
    desc: "Jual-beli produk olahan TPS (kompos, flakes PET, paving plastik, maggot) dan rekomendasi produk daur ulang berbasis ML.",
    href: "/marketplace",
    cta: "Buka Marketplace",
  },
];

const METRICS = [
  { value: "431", label: "Kelurahan & Desa Resmi BIG" },
  { value: "12", label: "Titik TPS Bandung Raya" },
  { value: "1:1000", label: "Preset Skala Peta Detail" },
  { value: "4 Role", label: "Warga, TPS, DLH, Admin" },
];

const TEAM = [
  {
    unit: "Divisi 01",
    name: "Tim Riset & Geospasial",
    role: "Data Wilayah Kepmendagri 2025, Kontur DEMNAS & Validasi Lapangan",
  },
  {
    unit: "Divisi 02",
    name: "Tim Rekayasa Web & DB",
    role: "Arsitektur Next.js, MapLibre GL JS, OSRM Routing & Database",
  },
  {
    unit: "Divisi 03",
    name: "Tim UX, Bisnis & Mitra",
    role: "Alur Warga/TPS/DLH & Model Keberlanjutan Ekonomi Sirkular",
  },
];

export default function LandingPage() {
  return (
    <div className="bg-surface">
      {/* Asymmetric Civic Editorial Hero */}
      <section className="border-b border-border-soft bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <FadeIn>
              <h1 className="max-w-2xl text-balance text-4xl font-extrabold leading-[1.12] tracking-[-0.025em] text-ink sm:text-5xl">
                Pilah &amp; Pantau <span className="text-brand">Sampah Bandung</span> Berbasis Data Geospasial
              </h1>
              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-muted sm:text-lg">
                Satu fitur satu tampilan untuk warga, petugas TPS/TPA, hingga pemantau DLH/KLHK.
                Menggabungkan batas administrasi resmi Kepmendagri 2025, prediksi kapasitas TPS 30 hari,
                ticketing truk TPA, dan ekonomi sirkular daur ulang.
              </p>
            </FadeIn>

            <FadeIn delay={0.08}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/peta"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-bold text-white shadow-sm transition duration-200 hover:bg-accent-hover active:scale-[0.98]"
                >
                  <span>Buka Peta Geospasial</span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <span className="text-xs font-medium text-muted">
                  Data batas wilayah asli BIG · Tanpa perlu akun untuk melihat peta
                </span>
              </div>
            </FadeIn>

            {/* Compact Trust Metrics Strip */}
            <FadeIn delay={0.14}>
              <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-border-soft pt-6 sm:grid-cols-4">
                {METRICS.map((m) => (
                  <div key={m.label}>
                    <dt className="text-xs font-medium text-muted">{m.label}</dt>
                    <dd className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums text-brand">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </FadeIn>
          </div>

          {/* Right: Structured Civic GIS Live Overview Card (Vector, CLS-free) */}
          <div className="lg:col-span-5">
            <FadeIn delay={0.1}>
              <div className="civic-card overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-border-soft bg-sage px-5 py-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand">
                    <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Cakupan Peta Bandung Raya</span>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand">
                    32.73 · 32.04
                  </span>
                </div>

                {/* Schematic Vector Map Preview */}
                <div className="relative bg-[#F2F7F5] p-5">
                  <svg
                    role="img"
                    aria-label="Ilustrasi cakupan geospasial Kota Bandung dan Kabupaten Bandung"
                    viewBox="0 0 360 200"
                    width="360"
                    height="200"
                    className="h-auto w-full rounded-xl border border-border-soft bg-[#F9FBF9]"
                  >
                    {/* Subtle contour lines */}
                    <path d="M10 42 Q120 18 220 55 T350 38" fill="none" stroke="#1D5C53" strokeOpacity="0.16" strokeWidth="1.2" />
                    <path d="M10 88 Q140 62 240 102 T350 84" fill="none" stroke="#1D5C53" strokeOpacity="0.14" strokeWidth="1.2" />
                    <path d="M10 144 Q130 120 250 156 T350 140" fill="none" stroke="#1D5C53" strokeOpacity="0.12" strokeWidth="1.2" />

                    {/* Kab. Bandung outer region (32.04 Teal-Slate) */}
                    <path
                      d="M52 128 L88 64 L178 44 L296 66 L322 132 L262 174 L126 176 Z"
                      fill="#2E6F8E"
                      fillOpacity="0.14"
                      stroke="#2E6F8E"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    {/* Kota Bandung inner region (32.73 Deep Pine) */}
                    <path
                      d="M126 78 L216 70 L246 112 L202 136 L132 126 Z"
                      fill="#1D5C53"
                      fillOpacity="0.24"
                      stroke="#1D5C53"
                      strokeWidth="2.5"
                    />
                    {/* OSRM flat route to TPA */}
                    <path
                      d="M168 100 Q116 92 64 56"
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {/* TPS Markers */}
                    <circle cx="168" cy="100" r="6" fill="#1D5C53" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="204" cy="96" r="6" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="222" cy="116" r="6" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="152" cy="148" r="5.5" fill="#1D5C53" stroke="#FFFFFF" strokeWidth="2" />
                    {/* TPA Sarimukti */}
                    <rect x="50" y="44" width="26" height="16" rx="4" fill="#1D5C53" />
                    <text x="63" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700">TPA</text>
                  </svg>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg border border-border-soft bg-white p-3">
                      <div className="flex items-center gap-1.5 font-bold text-ink">
                        <span className="h-2.5 w-2.5 rounded-sm bg-brand" aria-hidden="true" />
                        <span>Kota Bandung</span>
                      </div>
                      <div className="mt-0.5 text-muted">151 kelurahan · 32.73</div>
                    </div>
                    <div className="rounded-lg border border-border-soft bg-white p-3">
                      <div className="flex items-center gap-1.5 font-bold text-ink">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#2E6F8E]" aria-hidden="true" />
                        <span>Kab. Bandung</span>
                      </div>
                      <div className="mt-0.5 text-muted">280 kel/desa · 32.04</div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-lg border border-border-soft bg-white px-3.5 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <Mountain className="h-4 w-4 text-brand" aria-hidden="true" />
                      <span>Kontur DEM + Rute Landai</span>
                    </span>
                    <span className="rounded-full bg-sage px-2 py-0.5 font-semibold text-brand">
                      MapLibre GL
                    </span>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Kartu Fitur Utama — 2x2 Editorial Grid */}
      <section aria-labelledby="fitur-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 id="fitur-heading" className="text-balance text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Dirancang untuk Seluruh Ekosistem Pengelolaan Sampah
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            Setiap peran memiliki tampilan fokus tanpa menu bertumpuk — dari pemantauan TPS harian hingga jalur truk TPA.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <FadeIn key={f.title} delay={idx * 0.04}>
                <Link
                  href={f.href}
                  className="civic-card civic-card-interactive group flex h-full flex-col rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-sage text-brand">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted">{f.num}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-ink group-hover:text-brand transition-colors">
                    {f.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{f.desc}</p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                    <span>{f.cta}</span>
                    <ArrowUpRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </FadeIn>
            );
          })}
        </div>
      </section>

      {/* Profil Tim */}
      <section aria-labelledby="tim-heading" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="civic-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-sage text-brand">
              <Users className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="tim-heading" className="text-xl font-extrabold text-ink">
                Profil Tim Pengembang &amp; Peneliti
              </h2>
              <p className="text-sm text-muted">
                Kolaborasi lintas disiplin menjawab tantangan pengelolaan sampah di Bandung Raya.
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {TEAM.map((m) => (
              <div key={m.name} className="rounded-xl border border-border-soft bg-surface p-5">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand">
                  {m.unit}
                </div>
                <div className="mt-1.5 text-base font-bold text-ink">{m.name}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5 FAQ Utama di Landing Page */}
      <section aria-labelledby="faq-landing-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="faq-landing-heading" className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Butuh panduan interaktif lebih cepat? Gunakan tombol <strong>Bantuan</strong> di pojok kanan bawah.
            </p>
          </div>
          <Link
            href="/faq"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold text-brand transition hover:bg-sage"
          >
            <span>Lihat Semua FAQ</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 space-y-3">
          {LANDING_FAQ_FIVE.map((item) => (
            <details
              key={item.id}
              className="civic-card group rounded-xl open:border-brand"
            >
              <summary className="flex min-h-[56px] list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-ink">
                <span>{item.question}</span>
                <ChevronDown
                  className="size-5 shrink-0 text-brand transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="border-t border-border-soft px-5 pb-5 pt-3.5 text-sm leading-relaxed text-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
