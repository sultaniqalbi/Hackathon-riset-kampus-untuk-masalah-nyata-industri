import Link from "next/link";
import {
  Map,
  Truck,
  Sparkles,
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
  RollingNumber,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/Primitives";
import { LANDING_FAQ_FIVE } from "@/features/chatbot/faq-data";
import { LiveAlertMapPreview } from "@/features/home/LiveAlertMapPreview";

const PROCESS_STEPS = [
  {
    step: "01",
    icon: MapPin,
    title: "Pilah dan lapor warga",
    desc: "Warga memeriksa kapasitas TPS terdekat pada peta dan melaporkan penumpukan liar lengkap dengan foto dan lokasi.",
    offset: false,
  },
  {
    step: "02",
    icon: ClipboardCheck,
    title: "Catat volume TPS harian",
    desc: "Admin TPS memperbarui tonase terpilah dan status kapasitas aman, waspada, atau kritis setiap hari.",
    offset: true,
  },
  {
    step: "03",
    icon: Route,
    title: "Jadwal truk TPA landai",
    desc: "Armada memesan slot 30 menit menuju TPA Sarimukti dengan panduan kontur DEM dan rute paling landai.",
    offset: false,
  },
  {
    step: "04",
    icon: Recycle,
    title: "Pantau dan olah daur ulang",
    desc: "Pemerintah memantau statistik dan SLA penanganan sementara warga mengolah sampah lewat rekomendasi AI lokal.",
    offset: true,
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
                Platform pemetaan dan pengelolaan sampah Kota serta Kabupaten Bandung untuk warga,
                petugas TPS/TPA, dan pemerintah daerah secara real-time.
              </p>
            </FadeIn>

            <FadeIn delay={0.08}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/peta"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#B45309] active:scale-[0.98]"
                >
                  <span>Buka Peta Geospasial</span>
                  <ChevronRight className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 2. Seam-Straddling 4-Column KPI Bar */}
      <section
        aria-label="Ringkasan data GeoSirkul"
        className="surface-dark relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8"
      >
        <dl className="grid overflow-hidden rounded-xl shadow-sm lg:grid-cols-4">
          <div className="flex flex-col-reverse bg-[#D97706] px-6 py-6 text-white">
            <dt className="mt-1.5 text-sm font-medium text-white">
              Kelurahan &amp; Desa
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
              <dt className="mt-1.5 text-sm font-medium text-[#E6F2EF]">Peran Terintegrasi</dt>
              <dd className="text-3xl font-bold tabular-nums tracking-[-0.02em] sm:text-4xl">
                3 Peran
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* 3. Editorial Split Overview (tanpa label hijau atas & tanpa blok kotak penjelasan kanan bawah) */}
      <section
        aria-labelledby="overview-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <figure className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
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
                <span className="font-medium text-[#1D5C53]">Bandung Raya</span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6">
            <h2
              id="overview-heading"
              className="text-balance text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-[#1B2A28] sm:text-4xl"
            >
              Dari Sumber ke <span className="text-[#1D5C53]">Data Real-Time</span>
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#4B5E5B]">
              Pengelolaan sampah perkotaan kerap terhambat oleh pencatatan terpisah antara warga,
              pengelola TPS, armada pengangkut, dan dinas lingkungan hidup. GeoSirkul menyatukan
              seluruh siklus tersebut dalam peta batas wilayah resmi Kota dan Kabupaten Bandung.
            </p>
            <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[#4B5E5B]">
              Setiap halaman dirancang ringkas untuk satu tugas spesifik sehingga petugas lapangan,
              warga, maupun pengambil kebijakan dapat membaca status wilayah dengan cepat.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Staggered 4-Step Operational Process Band (tanpa subjudul hijau atas) */}
      <section
        aria-labelledby="proses-heading"
        className="border-y border-[#D1DDD9] bg-[#F2F7F5] py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="proses-heading"
            className="max-w-2xl text-balance text-3xl font-bold leading-[1.14] tracking-[-0.03em] text-[#1B2A28] sm:text-4xl"
          >
            Empat langkah operasional dari sumber hingga TPA
          </h2>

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

      {/* 5. Peta Peringatan Real-Time (peta bersih + pop-up notifikasi indikasi sampah -> /peta) */}
      <section aria-label="Peta peringatan sampah real-time" className="border-b border-[#D1DDD9] bg-[#F9FBF9] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LiveAlertMapPreview />
        </div>
      </section>

      {/* 6. 3 Modul Operasional Utama (Peta Geospasial, Tracking Truk TPA, AI Daur Ulang — tanpa label Layanan Utama & tanpa Marketplace) */}
      <section
        aria-labelledby="fitur-heading"
        className="border-b border-[#D1DDD9] bg-white py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2
              id="fitur-heading"
              className="text-balance text-3xl font-bold leading-[1.15] tracking-[-0.03em] text-[#1B2A28] sm:text-4xl"
            >
              Dirancang untuk seluruh ekosistem pengelolaan sampah
            </h2>
          </div>

          <StaggerGroup className="mt-10 grid gap-6 lg:grid-cols-3">
            {/* Modul 1: Peta Geospasial */}
            <StaggerItem className="flex">
              <Link
                href="/peta"
                className="group flex flex-1 flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D5C53]"
              >
                <div className="border-b border-[#D1DDD9] bg-[#E6F2EF] p-5">
                  <div className="flex items-center justify-between text-[#1D5C53]">
                    <Map className="size-5" strokeWidth={1.6} aria-hidden="true" />
                    <span className="text-xs font-medium tabular-nums">431 wilayah</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                      <span className="block font-semibold text-[#1D5C53]">Aman</span>
                      <span className="text-[11px] tabular-nums text-[#4B5E5B]">&lt; 70%</span>
                    </div>
                    <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                      <span className="block font-semibold text-[#B45309]">Waspada</span>
                      <span className="text-[11px] tabular-nums text-[#4B5E5B]">70–89%</span>
                    </div>
                    <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                      <span className="block font-semibold text-[#B91C1C]">Kritis</span>
                      <span className="text-[11px] tabular-nums text-[#4B5E5B]">&gt;= 90%</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-semibold text-[#1B2A28] transition-colors group-hover:text-[#1D5C53]">
                    Peta Geospasial
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4B5E5B]">
                    Pemetaan relasi TPS ke kelurahan, status kapasitas tiga warna beserta
                    persentase, serta titik laporan sampah liar dan sungai.
                  </p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D5C53]">
                    <span>Buka peta</span>
                    <ArrowUpRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            </StaggerItem>

            {/* Modul 2: Tracking Truk TPA */}
            <StaggerItem className="flex">
              <Link
                href="/peta?tab=truk"
                className="group flex flex-1 flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D5C53]"
              >
                <div className="border-b border-[#D1DDD9] bg-[#E6F2EF] p-5">
                  <div className="flex items-center justify-between text-[#1D5C53]">
                    <Truck className="size-5" strokeWidth={1.6} aria-hidden="true" />
                    <span className="text-xs font-medium tabular-nums">Slot 30 menit</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs tabular-nums">
                    <div className="rounded bg-[#1D5C53] px-2.5 py-2 text-white">
                      <span className="block font-semibold">07:00</span>
                      <span className="text-[11px] text-[#E6F2EF]">Aktif</span>
                    </div>
                    <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                      <span className="block font-semibold">07:30</span>
                      <span className="text-[11px] text-[#4B5E5B]">Terbuka</span>
                    </div>
                    <div className="rounded bg-white px-2.5 py-2 text-[#1B2A28]">
                      <span className="block font-semibold">08:00</span>
                      <span className="text-[11px] text-[#4B5E5B]">Terbuka</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-semibold text-[#1B2A28] transition-colors group-hover:text-[#1D5C53]">
                    Tracking Truk TPA
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4B5E5B]">
                    Jadwal slot keberangkatan armada menuju TPA Sarimukti lengkap dengan navigasi
                    rute landai yang terhubung langsung ke Google Maps.
                  </p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D5C53]">
                    <span>Pantau antrean</span>
                    <ArrowUpRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            </StaggerItem>

            {/* Modul 3: AI Daur Ulang */}
            <StaggerItem className="flex">
              <Link
                href="/rekomendasi-ai"
                className="group flex flex-1 flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D5C53]"
              >
                <div className="border-b border-[#D1DDD9] bg-[#E6F2EF] p-5">
                  <div className="flex items-center justify-between text-[#1D5C53]">
                    <Sparkles className="size-5" strokeWidth={1.6} aria-hidden="true" />
                    <span className="text-xs font-medium">Pemrosesan lokal</span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded bg-white px-2.5 py-2 font-medium text-[#1B2A28]">
                      Foto &amp; Kamera
                    </div>
                    <div className="rounded bg-white px-2.5 py-2 font-medium text-[#1B2A28]">
                      Rekomendasi Olahan
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-semibold text-[#1B2A28] transition-colors group-hover:text-[#1D5C53]">
                    AI Daur Ulang
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4B5E5B]">
                    Unggah foto atau pilih kategori sampah untuk mendapatkan rekomendasi produk
                    olahan bernilai ekonomi secara lokal tanpa API eksternal.
                  </p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D5C53]">
                    <span>Coba AI daur ulang</span>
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

      {/* 7. 5 FAQ Utama (tanpa subjudul hijau atas) */}
      <section
        aria-labelledby="faq-landing-heading"
        className="mx-auto max-w-7xl px-4 pt-14 pb-4 sm:px-6 lg:px-8 lg:pt-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="faq-landing-heading"
            className="text-2xl font-bold tracking-[-0.025em] text-[#1B2A28] sm:text-3xl"
          >
            Pertanyaan yang Sering Diajukan
          </h2>
          <Link
            href="/faq"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
          >
            <span>Lihat semua FAQ</span>
            <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 divide-y divide-[#D1DDD9] overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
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
