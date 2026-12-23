import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ExternalLink, Map, AlertTriangle } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LANDING_FAQ_FIVE } from "@/features/chatbot/faq-data";
import {
  KOTA_BANDUNG_2025_SUMMARY,
  OFFICIAL_SOURCES,
  REGIONAL_TPA_SPECS,
} from "@/lib/data/official-bandung-waste";
import galuraRitasiSnapshot from "@/lib/data/galura-ritasi-sarimukti.json";
import { getCapacityInfo } from "@/lib/geo/bandung-math";
import { OperationalPillars, type PillarPin } from "@/features/home/OperationalPillars";
import { ProcessStepsSection } from "@/features/home/ProcessStepsSection";
import { HoverFaqList } from "@/features/home/HoverFaqList";
import { OfficialDataSection } from "@/features/dashboard/OfficialDataSection";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import {
  ImageReveal,
  RollingNumber,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/Primitives";

export const dynamic = "force-dynamic";

const ROOT_PROBLEMS = [
  {
    code: "01",
    title: "Data buta (tanpa timbangan)",
    body: "Tonase harian TPS selama ini masih diperkirakan manual tanpa timbangan sehingga kepenuhan TPS tidak terpantau real-time dan data ke SIPSN sulit divalidasi. Pada standar indikatif SIPSN KLH 2025 (non-open dumping), sampah nasional terkelola tercatat sekitar 32% dan 68% belum terkelola.",
    source: "Wawancara TPS 3R Rancasari–Buahbatu & SIPSN KLH RI",
    date: "2025–2026",
    kind: "RISET_PRIMER" as const,
  },
  {
    code: "02",
    title: "Antrean TPA & pembengkakan biaya/BBM",
    body: "Pembatasan kuota TPA Sarimukti di kisaran ~980 ton/hari meninggalkan selisih ~200+ ton/hari yang memerlukan penanganan/pengalihan darurat (referensi biaya ±Rp385.000/ton atau sekitar Rp77 juta/hari). Antrean truk 2–5 km saat hujan dan kenaikan harga Dexlite menekan APBD persampahan DLH (±Rp348 miliar).",
    source: "Pemprov Jabar, Pemkot Bandung & Wawancara Lapangan TPS 3R",
    date: "2025–2026",
    kind: "REAL_OPEN_DATA" as const,
  },
  {
    code: "03",
    title: "Kapasitas TPS 3R jomplang terhadap beban wilayah",
    body: "Beban dua kecamatan (Rancasari & Buahbatu, ~100 RW) sempat menembus 60–70 ton/hari, sementara kapasitas mesin pemilah gibrik hanya 5 ton/hari. Akibatnya material yang seharusnya bisa didaur ulang malah terbuang langsung ke TPA.",
    source: "Wawancara Petugas TPS 3R Rancasari–Buahbatu (DLH Kota Bandung)",
    date: "2026",
    kind: "RISET_PRIMER" as const,
  },
  {
    code: "04",
    title: "Sampah liar luput dari pemantauan cepat",
    body: "Tumpukan sampah liar di tepi sungai dan jembatan rawan banjir belum terlaporkan dan terpetakan secara cepat ke unit Satuan Wilayah Kerja (SWK) DLH maupun layanan pengaduan Mal Pelayanan Publik (MPP) Jl. Sukabumi.",
    source: "Wawancara Petugas TPS 3R Rancasari–Buahbatu (DLH Kota Bandung)",
    date: "2026",
    kind: "RISET_PRIMER" as const,
  },
] as const;

const PIN_COORDS = [
  { x: "56%", y: "44%" },
  { x: "38%", y: "34%" },
  { x: "52%", y: "24%" },
];

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }

  const [tpsCount, kelurahanCount, sampleTps] = await Promise.all([
    prisma.tps.count(),
    prisma.kelurahan.count(),
    prisma.tps.findMany({
      take: 3,
      orderBy: [{ currentVolumeKg: "desc" }, { code: "asc" }],
      select: {
        id: true,
        code: true,
        name: true,
        kecamatan: true,
        currentVolumeKg: true,
        maxCapacityKg: true,
      },
    }),
  ]);

  const pillarPins: PillarPin[] = sampleTps.map((t, idx) => {
    const cap = getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg);
    const pos = PIN_COORDS[idx] ?? { x: "50%", y: "50%" };
    return {
      id: t.id,
      code: t.code,
      name: t.name,
      kecamatan: t.kecamatan,
      pct: cap.percent,
      status:
        cap.status === "KRITIS"
          ? "Kritis"
          : cap.status === "WASPADA"
            ? "Waspada"
            : "Aman",
      color: cap.color,
      x: pos.x,
      y: pos.y,
    };
  });

  const sarimuktiRit2025 = (galuraRitasiSnapshot?.data ?? [])
    .filter((r) => r.tahun === 2025)
    .reduce((sum, r) => sum + Number(r.jumlah_ritasi_sampah || 0), 0);

  return (
    <div className="bg-[#F9FBF9] text-[#1B2A28]">
      {/* 1. HERO SECTION */}
      <section className="bg-editorial-grid border-b border-[#D1DDD9]">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="space-y-6 lg:col-span-7">
              <h1 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#1B2A28] sm:text-5xl">
                Satu Peta, Seribu Manfaat, Untuk Bandung Bebas Sampah
              </h1>
              <p className="max-w-[58ch] text-base leading-relaxed text-[#4B5E5B]">
                Pantau TPS terdekat, atur jadwal angkut agar bebas antrean dan hemat BBM, laporkan
                sampah liar di sekitarmu, serta cek nilai ekonomi daur ulangnya dalam satu langkah.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/peta"
                  className="btn-tactile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#D97706] px-6 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
                >
                  <Map className="h-4 w-4" aria-hidden="true" />
                  <span>Buka Peta</span>
                </Link>
                <Link
                  href="/lapor-sampah"
                  className="btn-tactile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#1D5C53] bg-white px-6 text-sm font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
                >
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>Berikan Laporan</span>
                </Link>
              </div>
            </div>

            <div className="space-y-2.5 lg:col-span-5">
              <figure className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
                <ImageReveal>
                  <Image
                    src="/images/hero-bandung-waste.jpg"
                    alt="Aktivitas pengelolaan dan pemilahan sampah wilayah Bandung Raya"
                    width={900}
                    height={620}
                    priority
                    className="aspect-[16/11] w-full object-cover"
                  />
                </ImageReveal>
                <figcaption className="border-t border-[#D1DDD9] bg-white px-4 py-2.5">
                  <DataSourceTag
                    source="Dokumentasi Lapangan Pengelolaan Sampah Bandung"
                    date="2026"
                    kind="RISET_PRIMER"
                  />
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Angka Kunci: 1 baris dengan garis pemisah (bukan deretan kartu berulang) */}
          <dl className="mt-10 grid grid-cols-1 divide-y divide-[#D1DDD9] border-y border-[#D1DDD9] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5 sm:border-b sm:border-r sm:border-[#D1DDD9] lg:border-b-0 lg:border-r-0">
              <dt className="text-xs font-semibold text-[#4B5E5B]">Jumlah TPS Terpetakan</dt>
              <dd className="mt-1.5 text-3xl font-extrabold tabular-nums text-[#1B2A28]">
                <RollingNumber value={tpsCount} />
              </dd>
              <p className="mt-1.5 font-mono text-[11px] text-[#4B5E5B]">
                Data Resmi · DLH Bandung · 2025
              </p>
            </div>

            <div className="p-5 sm:border-b sm:border-[#D1DDD9] lg:border-b-0">
              <dt className="text-xs font-semibold text-[#4B5E5B]">Fasilitas TPA Regional</dt>
              <dd className="mt-1.5 text-3xl font-extrabold tabular-nums text-[#1B2A28]">
                <RollingNumber value={REGIONAL_TPA_SPECS.length} />
              </dd>
              <p className="mt-1.5 font-mono text-[11px] text-[#4B5E5B]">
                Sarimukti &amp; Legok Nangka · 2025
              </p>
            </div>

            <div className="p-5 sm:border-r sm:border-[#D1DDD9] lg:border-r-0">
              <dt className="text-xs font-semibold text-[#4B5E5B]">
                Rata-rata Timbulan Harian Kota Bandung
              </dt>
              <dd className="mt-1.5 text-3xl font-extrabold tabular-nums text-[#1D5C53]">
                <RollingNumber value={KOTA_BANDUNG_2025_SUMMARY.avgDailyTonPerDay} decimals={2} />{" "}
                <span className="text-base font-bold text-[#4B5E5B]">ton/hari</span>
              </dd>
              <p className="mt-1.5 font-mono text-[11px] text-[#4B5E5B]">
                Data Resmi · Open Data DLH · 2025
              </p>
            </div>

            <div className="p-5">
              <dt className="text-xs font-semibold text-[#4B5E5B]">Batas Kelurahan &amp; Desa</dt>
              <dd className="mt-1.5 text-3xl font-extrabold tabular-nums text-[#1B2A28]">
                <RollingNumber value={kelurahanCount} />
              </dd>
              <p className="mt-1.5 font-mono text-[11px] text-[#4B5E5B]">
                Data Resmi · BIG &amp; Kemendagri · 2025
              </p>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. TENTANG KAMI & 4 AKAR MASALAH */}
      <section
        id="tentang-kami"
        aria-labelledby="tentang-kami-heading"
        className="border-b border-[#D1DDD9] bg-white py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <ScrollReveal className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold text-[#1D5C53]">Tentang Kami &amp; Akar Masalah</p>
              <h2 id="tentang-kami-heading" className="section-title text-[#1B2A28]">
                Mengapa pengelolaan sampah Bandung Raya tersendat dari TPS hingga TPA?
              </h2>
              <p className="text-sm leading-relaxed text-[#1B2A28]">
                Pengelolaan sampah Bandung Raya terhambat karena{" "}
                <strong>data TPS masih kira-kira (tanpa timbangan)</strong>, sehingga saat{" "}
                <strong>kuota TPA Sarimukti dipangkas</strong>, pengangkutan macet dan boros BBM,
                TPS 3R kewalahan, serta sampah bernilai ikut terbuang mentah ke TPA.
              </p>
              <div className="border-t border-[#D1DDD9] pt-4">
                <DataSourceTag
                  source="Wawancara TPS 3R Rancasari–Buahbatu, SIPSN KLH & DLH Bandung"
                  date="2025–2026"
                  kind="RISET_PRIMER"
                />
              </div>
            </ScrollReveal>

            <StaggerGroup className="lg:col-span-7">
              <ol className="divide-y divide-[#D1DDD9] border-y border-[#D1DDD9]">
                {ROOT_PROBLEMS.map((item) => (
                  <li key={item.code}>
                    <StaggerItem className="grid gap-3 py-5 sm:grid-cols-12">
                      <div className="sm:col-span-2">
                        <span className="font-mono text-base font-bold tabular-nums text-[#1D5C53]">
                          {item.code}
                        </span>
                      </div>
                      <div className="space-y-2 sm:col-span-10">
                        <h3 className="text-base font-bold text-[#1B2A28]">{item.title}</h3>
                        <p className="text-sm leading-relaxed text-[#4B5E5B]">{item.body}</p>
                        <DataSourceTag source={item.source} date={item.date} kind={item.kind} />
                      </div>
                    </StaggerItem>
                  </li>
                ))}
              </ol>
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* 3. EMPAT PILAR OPERASIONAL */}
      <OperationalPillars pins={pillarPins} sarimuktiRit2025={sarimuktiRit2025} />

      {/* 4. ALUR KERJA / PANDUAN */}
      <ProcessStepsSection />

      {/* 5. KREDIBILITAS & SUMBER DATA (100% REAL OPEN DATA) */}
      <section
        id="kredibilitas-data"
        aria-labelledby="kredibilitas-heading"
        className="border-t border-[#D1DDD9] bg-[#F9FBF9] py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#1D5C53]">Kredibilitas &amp; sumber data</p>
              <h2 id="kredibilitas-heading" className="section-title mt-1.5 text-[#1B2A28]">
                100% data terbuka pemerintah daerah &amp; riset lapangan terverifikasi
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#4B5E5B] lg:col-span-5 lg:text-right">
              Setiap angka, tabel, dan grafik di GeoSirkul menyertakan instansi sumber, periode
              rilis, dan tautan arsip agar dapat dipertanggungjawabkan secara publik.
            </p>
          </div>

          <OfficialDataSection />

          {/* Tabel Portal Resmi (Stack < 680px via @container) */}
          <div className="space-y-2.5">
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Daftar sumber data resmi GeoSirkul">
              <table className="responsive-table">
                <thead>
                  <tr>
                    <th scope="col">Instansi / Portal</th>
                    <th scope="col">Cakupan Dataset</th>
                    <th scope="col">Jenis Data</th>
                    <th scope="col">Tautan Resmi</th>
                  </tr>
                </thead>
                <tbody>
                  {OFFICIAL_SOURCES.map((src) => (
                    <tr key={src.id}>
                      <th scope="row" className="font-bold text-[#1B2A28]">
                        {src.agency}
                      </th>
                      <td data-label="Cakupan" className="text-[#4B5E5B]">
                        {src.scope}
                      </td>
                      <td data-label="Jenis">
                        <span className="inline-flex rounded-md border border-[#1D5C53]/25 bg-[#E6F2EF] px-2 py-0.5 text-xs font-semibold text-[#1D5C53]">
                          Data Resmi
                        </span>
                      </td>
                      <td data-label="Tautan">
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#1D5C53] underline-offset-4 hover:underline"
                        >
                          <span>Buka Portal</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <DataSourceTag
              source="Katalog Portal Data Terbuka Pemprov Jabar, Pemkot Bandung, Pemkab Bandung & KLH RI"
              date="Diperbarui 2025–2026"
              kind="REAL_OPEN_DATA"
            />
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section
        id="faq-beranda"
        aria-labelledby="faq-heading"
        className="border-t border-[#D1DDD9] bg-white py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              <p className="text-xs font-semibold text-[#1D5C53]">Pertanyaan umum</p>
              <h2 id="faq-heading" className="section-title text-[#1B2A28]">
                Jawaban singkat seputar layanan GeoSirkul
              </h2>
              <p className="text-sm leading-relaxed text-[#4B5E5B]">
                Pelajari aturan pelaporan warga, akses AI daur ulang, dan sumber data geospasial
                Bandung Raya.
              </p>
              <div className="pt-2">
                <Link
                  href="/faq"
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-[#1D5C53] bg-white px-4 text-sm font-bold text-[#1D5C53] transition-colors duration-150 hover:bg-[#E6F2EF]"
                >
                  Lihat seluruh FAQ
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <HoverFaqList items={LANDING_FAQ_FIVE} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
