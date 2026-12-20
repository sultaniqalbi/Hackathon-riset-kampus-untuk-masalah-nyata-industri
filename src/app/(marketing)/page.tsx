import Link from "next/link";
import {
  Map,
  ShieldCheck,
  Truck,
  ShoppingBag,
  ChevronRight,
  ArrowUpRight,
  ChevronDown,
  ClipboardCheck,
  Recycle,
  Route,
  MapPin,
} from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import {
  AnimatedBar,
  RollingNumber,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/Primitives";
import { LANDING_FAQ_FIVE } from "@/features/chatbot/faq-data";

const PROCESS_STEPS = [
  {
    step: "Langkah 01",
    icon: MapPin,
    title: "Pilah dan lapor warga",
    desc: "Warga memeriksa kapasitas TPS terdekat pada peta dan melaporkan penumpukan liar lengkap dengan lokasi.",
    offset: false,
  },
  {
    step: "Langkah 02",
    icon: ClipboardCheck,
    title: "Catat volume TPS harian",
    desc: "Admin TPS memperbarui tonase terpilah dan status kapasitas aman, waspada, atau kritis setiap hari.",
    offset: true,
  },
  {
    step: "Langkah 03",
    icon: Route,
    title: "Jadwal truk TPA landai",
    desc: "Armada memesan slot 30 menit menuju TPA Sarimukti dengan panduan kontur DEM dan rute paling landai.",
    offset: false,
  },
  {
    step: "Langkah 04",
    icon: Recycle,
    title: "Pantau dan olah sirkular",
    desc: "DLH dan KLHK memantau tren wilayah sementara hasil olahan TPS disalurkan lewat marketplace daur ulang.",
    offset: true,
  },
];

const IMPACT_BARS = [
  {
    label: "Batas Kelurahan Asli BIG",
    pct: 100,
    note: "431 poligon Kota & Kab. Bandung",
  },
  {
    label: "Kontur DEM & Rute Landai",
    pct: 94,
    note: "Elevasi DEMNAS & navigasi OSRM",
  },
  {
    label: "Pemilahan Organik & Plastik",
    pct: 78,
    note: "Target operasional fasilitas TPS 3R",
  },
];

const TEAM = [
  {
    initials: "RG",
    discipline: "Riset & Geospasial",
    name: "Tim Riset & Geospasial",
    role: "Data wilayah Kepmendagri 2025, kontur DEMNAS, dan validasi titik TPS Bandung Raya.",
  },
  {
    initials: "RW",
    discipline: "Rekayasa Web & Data",
    name: "Tim Rekayasa Web & DB",
    role: "Arsitektur Next.js, MapLibre GL JS, routing OSRM, dan pemodelan basis data relasional.",
  },
  {
    initials: "UB",
    discipline: "UX, Bisnis & Mitra",
    name: "Tim UX, Bisnis & Mitra",
    role: "Alur satu fitur satu tampilan untuk warga, TPS, dan dinas serta model ekonomi sirkular.",
  },
];

export default function LandingPage() {
  return (
    <div className="bg-[#F9FBF9] text-[#1B2A28]">
      {/* 1. Full-bleed Photographic Hero */}
      <section className="surface-dark relative isolate overflow-hidden bg-[#113530]">
        <img
          src="/images/hero-bandung-waste.jpg"
          alt="Aktivitas pengelolaan dan pemilahan sampah perkotaan di Bandung Raya"
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#113530]/94 via-[#1D5C53]/76 to-[#1D5C53]/28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#113530]/55 via-transparent to-transparent sm:hidden"
        />

        <div className="mx-auto max-w-7xl px-4 pt-16 pb-28 sm:px-6 sm:pt-20 sm:pb-32 lg:px-8 lg:pt-24 lg:pb-36">
          <div className="max-w-2xl">
            <FadeIn>
              <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]">
                Pilah dan Pantau{" "}
                <span className="text-[#E6F2EF] underline decoration-[#D97706] decoration-2 underline-offset-8">
                  Sampah Bandung
                </span>{" "}
                Berbasis Data Geospasial
              </h1>
              <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-[#E6F2EF] sm:text-lg">
                Satu fitur satu tampilan untuk warga, petugas TPS/TPA, hingga pemantau DLH dan
                KLHK. Menggabungkan batas resmi Kepmendagri 2025, prediksi kapasitas TPS 30 hari,
                ticketing truk TPA, dan ekonomi sirkular daur ulang.
              </p>
            </FadeIn>

            <FadeIn delay={0.08}>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link
                  href="/peta"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#B45309]"
                >
                  <span>Buka Peta Geospasial</span>
                  <ChevronRight className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </Link>
                <span className="text-xs font-medium text-[#E6F2EF]">
                  Data batas wilayah asli BIG · Terbuka tanpa login
                </span>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 2. Signature Seam-Straddling 4-Column KPI Bar */}
      <section
        aria-label="Ringkasan data GeoSirkul"
        className="surface-dark relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8"
      >
        <dl className="grid overflow-hidden rounded-xl shadow-sm lg:grid-cols-4">
          <div className="flex flex-col-reverse bg-[#D97706] px-6 py-6 text-white">
            <dt className="mt-1.5 text-sm font-medium text-white">
              Kelurahan &amp; Desa Asli BIG
            </dt>
            <dd className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
              <RollingNumber value={431} />
            </dd>
          </div>

          <div className="grid divide-y divide-white/20 bg-[#1D5C53] text-white sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-3">
            <div className="flex flex-col-reverse px-6 py-6">
              <dt className="mt-1.5 text-sm font-medium text-[#E6F2EF]">TPS Terpantau</dt>
              <dd className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
                <RollingNumber value={12} />
              </dd>
            </div>
            <div className="flex flex-col-reverse px-6 py-6">
              <dt className="mt-1.5 text-sm font-medium text-[#E6F2EF]">Skala Peta Detail</dt>
              <dd className="text-3xl font-bold tabular-nums tracking-[-0.02em] sm:text-4xl">
                1:1000
              </dd>
            </div>
            <div className="flex flex-col-reverse px-6 py-6">
              <dt className="mt-1.5 text-sm font-medium text-[#E6F2EF]">Terintegrasi</dt>
              <dd className="text-3xl font-bold tabular-nums tracking-[-0.02em] sm:text-4xl">
                4 Role
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* 3. Editorial Split Overview */}
      <section
        aria-labelledby="overview-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <figure className="overflow-hidden rounded-lg border border-[#D1DDD9] bg-white">
              <img
                src="/images/about-tps3r-sorting.jpg"
                alt="Pemilahan sampah organik dan material daur ulang di fasilitas TPS 3R Bandung"
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="flex items-center justify-between border-t border-[#D1DDD9] px-4 py-2.5 text-xs text-[#4B5E5B]">
                <span>Pemilahan terpilah fasilitas TPS 3R</span>
                <span className="tabular-nums font-medium text-[#1D5C53]">Bandung Raya</span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-[#1D5C53]">Transparansi operasional</p>
            <h2
              id="overview-heading"
              className="mt-2 text-balance text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-[#1B2A28] sm:text-4xl"
            >
              Dari Sumber ke <span className="text-[#1D5C53]">Data Real-Time</span>
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#4B5E5B]">
              Pengelolaan sampah perkotaan kerap terhambat oleh pencatatan terpisah antara warga,
              pengelola TPS, armada pengangkut, dan dinas lingkungan hidup. GeoSirkul
              menyatukan seluruh siklus tersebut dalam peta batas wilayah resmi.
            </p>
            <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[#4B5E5B]">
              Setiap halaman dirancang ringkas untuk satu tugas spesifik sehingga petugas lapangan,
              warga, maupun pengambil kebijakan dapat membaca status wilayah tanpa hambatan.
            </p>

            <div className="mt-6 rounded-lg border border-[#D1DDD9] bg-[#E6F2EF] p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 size-5 shrink-0 text-[#1D5C53]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <div className="text-sm leading-relaxed text-[#1B2A28]">
                  <p className="font-semibold text-[#1D5C53]">Pemisahan sumber data terverifikasi</p>
                  <p className="mt-1 text-[#4B5E5B]">
                    Data Resmi Kepmendagri 2430-2025 &amp; BIG dipisah tegas dari Data Simulasi
                    operasional melalui penanda sumber terbuka di seluruh antarmuka.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Staggered 4-Step Operational Process Band */}
      <section
        aria-labelledby="proses-heading"
        className="border-y border-[#D1DDD9] bg-[#F2F7F5] py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-[#1D5C53]">Alur kerja terintegrasi</p>
              <h2
                id="proses-heading"
                className="mt-2 text-balance text-3xl font-bold leading-[1.14] tracking-[-0.03em] text-[#1B2A28] sm:text-4xl"
              >
                Empat langkah operasional
                <br className="hidden sm:block" /> dari sumber hingga TPA
              </h2>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-lg bg-[#1D5C53] p-5 text-sm leading-relaxed text-[#E6F2EF]">
                Dirancang untuk empat peran aktif — Warga, Admin TPS, Pemantau DLH/KLHK, dan Super
                Admin — dengan satu standar data spasial Bandung Raya.
              </div>
            </div>
          </div>

          <StaggerGroup className="mt-12 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem
                  key={item.step}
                  className={`rounded-xl border border-[#D1DDD9] bg-white p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ${
                    item.offset ? "lg:mt-10" : "lg:mt-0"
                  }`}
                >
                  <Icon
                    className="size-6 text-[#1D5C53]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <p className="mt-5 text-xs font-semibold tabular-nums text-[#1D5C53]">
                    {item.step}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold text-[#1B2A28]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5E5B]">{item.desc}</p>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* 5. Balanced 50/50 Split Impact & Bandung Coverage Band */}
      <section
        aria-labelledby="dampak-heading"
        className="border-b border-[#D1DDD9] bg-[#F9FBF9] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl border border-[#D1DDD9] bg-white shadow-sm lg:grid-cols-2">
            {/* Left half: Deep Pine topographic Bandung Raya GIS panel */}
            <div className="surface-dark relative flex min-h-[380px] flex-col justify-between overflow-hidden bg-[#15453E] p-6 sm:p-10 lg:min-h-[500px] lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#E6F2EF]">
            <span className="font-semibold text-white">Peta Topografi &amp; Koridor TPA</span>
            <span className="tabular-nums text-[#E6F2EF]/85">DEMNAS · MapLibre GL JS</span>
          </div>

          <svg
            role="img"
            aria-label="Peta topografi Kota Bandung 32.73 dan Kabupaten Bandung 32.04 beserta kontur elevasi dan koridor rute landai menuju TPA Sarimukti"
            viewBox="0 0 640 420"
            width="640"
            height="420"
            className="my-4 h-auto w-full flex-1"
          >
            {/* Subtle cartographic coordinate grid */}
            <g stroke="#E6F2EF" strokeOpacity="0.08" strokeWidth="1">
              <line x1="0" y1="84" x2="640" y2="84" />
              <line x1="0" y1="168" x2="640" y2="168" />
              <line x1="0" y1="252" x2="640" y2="252" />
              <line x1="0" y1="336" x2="640" y2="336" />
              <line x1="128" y1="0" x2="128" y2="420" />
              <line x1="256" y1="0" x2="256" y2="420" />
              <line x1="384" y1="0" x2="384" y2="420" />
              <line x1="512" y1="0" x2="512" y2="420" />
            </g>

            {/* Bandung Basin elevation contour lines */}
            <g fill="none" stroke="#E6F2EF" strokeOpacity="0.18" strokeWidth="1.2">
              <path d="M16 68 Q170 28 320 74 T624 52" />
              <path d="M16 124 Q190 88 345 138 T624 114" />
              <path d="M16 196 Q205 154 370 210 T624 184" />
              <path d="M16 276 Q180 236 365 292 T624 264" />
              <path d="M16 356 Q210 322 390 368 T624 342" />
            </g>

            {/* Kabupaten Bandung (32.04) outer administrative boundary */}
            <path
              d="M92 268 L156 124 L318 82 L534 128 L578 272 L468 364 L222 372 Z"
              fill="#2E6F8E"
              fillOpacity="0.22"
              stroke="#E6F2EF"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="6 5"
            />

            {/* Kota Bandung (32.73) inner administrative boundary */}
            <path
              d="M226 154 L392 140 L446 226 L368 278 L238 258 Z"
              fill="#1D5C53"
              fillOpacity="0.72"
              stroke="#E6F2EF"
              strokeWidth="2.5"
            />

            {/* OSRM low-slope corridor to TPA Sarimukti */}
            <path
              d="M312 204 Q212 184 114 106"
              fill="none"
              stroke="#D97706"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M376 196 Q344 202 312 204"
              fill="none"
              stroke="#D97706"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />

            {/* Monitored TPS nodes */}
            <circle cx="312" cy="204" r="7" fill="#E6F2EF" stroke="#15453E" strokeWidth="2.5" />
            <circle cx="376" cy="196" r="7" fill="#D97706" stroke="#15453E" strokeWidth="2.5" />
            <circle cx="342" cy="242" r="6" fill="#E6F2EF" stroke="#15453E" strokeWidth="2" />
            <circle cx="272" cy="306" r="6" fill="#E6F2EF" stroke="#15453E" strokeWidth="2" />
            <circle cx="468" cy="284" r="6" fill="#D97706" stroke="#15453E" strokeWidth="2" />

            {/* TPA Sarimukti destination marker */}
            <rect x="74" y="84" width="84" height="28" rx="4" fill="#D97706" />
            <text
              x="116"
              y="102"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="700"
            >
              TPA Sarimukti
            </text>

            {/* Region labels */}
            <text x="328" y="182" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
              Kota Bandung 32.73
            </text>
            <text x="478" y="330" textAnchor="middle" fill="#E6F2EF" fontSize="12" fontWeight="600">
              Kab. Bandung 32.04
            </text>
            <text x="564" y="48" textAnchor="end" fill="#E6F2EF" fillOpacity="0.7" fontSize="10">
              +768 mdpl
            </text>
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-md border border-white/15 bg-[#113530]/90 px-3.5 py-2 text-xs font-medium tabular-nums text-[#E6F2EF]">
              Kota Bandung 32.73 · Kab. Bandung 32.04
            </span>
            <span className="text-xs text-[#E6F2EF]/85">Koridor rute landai &lt; 8%</span>
          </div>
        </div>

        {/* Right half: Coverage progress indicators */}
        <div className="flex flex-col justify-center bg-[#FFFFFF] px-6 py-12 sm:px-10 lg:px-12 lg:py-14">
          <p className="text-sm font-semibold text-[#1D5C53]">Kesiapan infrastruktur data</p>
          <h2
            id="dampak-heading"
            className="mt-2 text-balance text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-[#1B2A28] sm:text-4xl"
          >
            Cakupan Wilayah dan{" "}
            <span className="text-[#1D5C53]">Indikator Lapangan</span>
          </h2>
          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[#4B5E5B]">
            Integrasi poligon administrasi asli BIG, profil lereng DEMNAS untuk efisiensi armada,
            serta pelacakan komposisi pilahan di titik TPS.
          </p>

          <div className="mt-8 space-y-6">
            {IMPACT_BARS.map((bar) => (
              <div key={bar.label}>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <span className="text-sm font-semibold text-[#1B2A28]">{bar.label}</span>
                    <span className="ml-2 hidden text-xs text-[#4B5E5B] sm:inline">
                      {bar.note}
                    </span>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-[#1D5C53]">
                    {bar.pct}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={bar.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={bar.label}
                  className="mt-2 h-2 w-full overflow-hidden rounded-sm bg-[#D1DDD9]"
                >
                  <AnimatedBar percent={bar.pct} color="#1D5C53" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9">
            <Link
              href="/peta"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1D5C53] bg-white px-5 py-2.5 text-sm font-semibold text-[#1D5C53] transition-colors duration-200 hover:bg-[#E6F2EF]"
            >
              <span>Jelajahi Peta Bandung Raya</span>
              <ArrowUpRight className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>
          </div>
        </div>
      </section>

      {/* 6. 3-Column Editorial Feature Showcase on Pure White */}
      <section
        aria-labelledby="fitur-heading"
        className="border-b border-[#D1DDD9] bg-white py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#1D5C53]">Layanan utama</p>
            <h2
              id="fitur-heading"
              className="mt-2 text-balance text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-[#1B2A28] sm:text-4xl"
            >
              Dirancang untuk seluruh ekosistem pengelolaan sampah
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4B5E5B]">
              Tiga modul inti yang saling terhubung dari pemetaan wilayah, pengangkutan TPA, hingga
              hilirisasi produk daur ulang.
            </p>
          </div>

          <StaggerGroup className="mt-10 grid gap-6 lg:grid-cols-3">
            {/* Card 1: Peta Geospasial & Kontur */}
            <StaggerItem className="flex">
            <Link
              href="/peta"
              className="group flex flex-1 flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-colors duration-200 hover:border-[#1D5C53]"
            >
              <div className="border-b border-[#D1DDD9] bg-[#E6F2EF] p-5">
                <div className="flex items-center justify-between text-[#1D5C53]">
                  <Map className="size-5" strokeWidth={1.6} aria-hidden="true" />
                  <span className="text-xs font-medium tabular-nums">431 batas · 1:1000</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                    <span className="block font-semibold text-[#1D5C53]">Aman</span>
                    <span className="text-[11px] text-[#4B5E5B]">&lt; 70%</span>
                  </div>
                  <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                    <span className="block font-semibold text-[#B45309]">Waspada</span>
                    <span className="text-[11px] text-[#4B5E5B]">70–89%</span>
                  </div>
                  <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                    <span className="block font-semibold text-[#B91C1C]">Kritis</span>
                    <span className="text-[11px] text-[#4B5E5B]">&gt;= 90%</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-semibold text-[#1B2A28] transition-colors group-hover:text-[#1D5C53]">
                  Peta Geospasial &amp; Kontur
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4B5E5B]">
                  Batas asli 431 kelurahan dan desa Kota serta Kabupaten Bandung, status kapasitas 3
                  warna, kontur DEM, dan rekomendasi rute landai.
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D5C53]">
                  <span>Buka peta interaktif</span>
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
            </StaggerItem>

            {/* Card 2: Ticketing Truk TPA Sarimukti */}
            <StaggerItem className="flex">
            <Link
              href="/peta?tab=truk"
              className="group flex flex-1 flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-colors duration-200 hover:border-[#1D5C53]"
            >
              <div className="border-b border-[#D1DDD9] bg-[#E6F2EF] p-5">
                <div className="flex items-center justify-between text-[#1D5C53]">
                  <Truck className="size-5" strokeWidth={1.6} aria-hidden="true" />
                  <span className="text-xs font-medium tabular-nums">Slot 30 menit</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs tabular-nums">
                  <div className="rounded bg-[#1D5C53] px-2.5 py-2 text-white">
                    <span className="block font-semibold">06:00</span>
                    <span className="text-[11px] text-[#E6F2EF]">Aktif</span>
                  </div>
                  <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                    <span className="block font-semibold">06:30</span>
                    <span className="text-[11px] text-[#4B5E5B]">Terbuka</span>
                  </div>
                  <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                    <span className="block font-semibold">07:00</span>
                    <span className="text-[11px] text-[#4B5E5B]">Terbuka</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-semibold text-[#1B2A28] transition-colors group-hover:text-[#1D5C53]">
                  Ticketing Truk TPA Sarimukti
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4B5E5B]">
                  Pemesanan jadwal keberangkatan armada tiap 30 menit dan pembaruan kendala lapangan
                  untuk mengurangi antrean panjang di gerbang TPA.
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D5C53]">
                  <span>Pantau antrean TPA</span>
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
            </StaggerItem>

            {/* Card 3: Marketplace & AI Daur Ulang */}
            <StaggerItem className="flex">
            <Link
              href="/marketplace"
              className="group flex flex-1 flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-colors duration-200 hover:border-[#1D5C53]"
            >
              <div className="border-b border-[#D1DDD9] bg-[#E6F2EF] p-5">
                <div className="flex items-center justify-between text-[#1D5C53]">
                  <ShoppingBag className="size-5" strokeWidth={1.6} aria-hidden="true" />
                  <span className="text-xs font-medium">Ekonomi sirkular</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded bg-white px-2.5 py-2 font-medium text-[#1B2A28]">
                    Kompos &amp; Maggot
                  </div>
                  <div className="rounded bg-white px-2.5 py-2 font-medium text-[#1B2A28]">
                    Flakes PET &amp; Paving
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-semibold text-[#1B2A28] transition-colors group-hover:text-[#1D5C53]">
                  Marketplace &amp; AI Daur Ulang
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4B5E5B]">
                  Katalog produk olahan TPS terpilah dan rekomendasi pengolahan material berbasis
                  machine learning untuk menekan residu ke TPA.
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D5C53]">
                  <span>Buka marketplace</span>
                  <ArrowUpRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* 7a. Profil Tim (3-column editorial strip, single-level containment) */}
      <section
        aria-labelledby="tim-heading"
        className="border-b border-[#D1DDD9] bg-[#F9FBF9] py-14 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#1D5C53]">Profil tim</p>
              <h2
                id="tim-heading"
                className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-[#1B2A28] sm:text-3xl"
              >
                Tim Pengembang &amp; Peneliti
              </h2>
            </div>
            <p className="max-w-[44ch] text-sm text-[#4B5E5B]">
              Kolaborasi lintas disiplin menjawab tantangan pengelolaan sampah di Bandung Raya.
            </p>
          </div>

          <div className="mt-8 grid gap-6 border-t border-[#D1DDD9] pt-8 sm:grid-cols-3">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="rounded-xl border border-[#D1DDD9] bg-white p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-xs font-bold text-[#1D5C53]"
                  >
                    {member.initials}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#1D5C53]">{member.discipline}</p>
                    <h3 className="text-base font-semibold text-[#1B2A28]">{member.name}</h3>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4B5E5B]">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7b. 5 FAQ Utama */}
      <section
        aria-labelledby="faq-landing-heading"
        className="mx-auto max-w-7xl px-4 pt-14 pb-4 sm:px-6 lg:px-8 lg:pt-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#1D5C53]">Panduan singkat</p>
            <h2
              id="faq-landing-heading"
              className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-[#1B2A28] sm:text-3xl"
            >
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-2 text-sm text-[#4B5E5B]">
              Butuh panduan interaktif lebih cepat? Gunakan tombol{" "}
              <strong className="font-semibold text-[#1B2A28]">Bantuan</strong> di pojok kanan
              bawah.
            </p>
          </div>
          <Link
            href="/faq"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
          >
            <span>Lihat semua FAQ</span>
            <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 divide-y divide-[#D1DDD9] overflow-hidden rounded-lg border border-[#D1DDD9] bg-white">
          {LANDING_FAQ_FIVE.map((item) => (
            <details key={item.id} className="group">
              <summary className="flex min-h-[56px] list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#1B2A28] transition-colors hover:bg-[#F9FBF9]">
                <span>{item.question}</span>
                <ChevronDown
                  className="size-5 shrink-0 text-[#1D5C53] transition-transform duration-200 group-open:rotate-180"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </summary>
              <p className="border-t border-[#D1DDD9] bg-[#F9FBF9] px-5 py-4 text-sm leading-relaxed text-[#4B5E5B]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
