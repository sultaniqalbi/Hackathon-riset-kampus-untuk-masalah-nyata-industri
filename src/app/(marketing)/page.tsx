import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowUpRight, BarChart3, Leaf, MapPin, Trash2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LANDING_FAQ_FIVE } from "@/features/chatbot/faq-data";
import { KOTA_BANDUNG_2025_SUMMARY } from "@/lib/data/official-bandung-waste";
import galuraRitasiSnapshot from "@/lib/data/galura-ritasi-sarimukti.json";
import { getCapacityInfo } from "@/lib/geo/bandung-math";
import { HeroCtaButtons } from "@/features/home/HeroCtaButtons";
import { ProblemSolutionSection } from "@/features/home/ProblemSolutionSection";
import { OperationalPillars, type PillarPin } from "@/features/home/OperationalPillars";
import { HoverFaqList } from "@/features/home/HoverFaqList";
import { RollingNumber } from "@/components/motion/Primitives";

export const dynamic = "force-dynamic";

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
      {/* 1. HERO SECTION (HYBRID GEDUNG SATE + 4 KPI VERIFIABLE) */}
      <section className="relative overflow-hidden border-b border-[#D1DDD9] bg-[#F9FBF9]">
        {/* Latar Gedung Sate di sisi kanan dengan gradasi mulus ke kiri */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Image
            src="/images/hero-gedung-sate.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-right opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F9FBF9] via-[#F9FBF9]/92 to-[#F9FBF9]/15 lg:via-[#F9FBF9]/85" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F9FBF9] to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-4 pt-10 pb-10 sm:px-6 sm:pt-12 md:pt-14 lg:px-8 lg:pt-16 lg:pb-14">
          <div className="max-w-2xl space-y-5">
            <h1 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#1B2A28] sm:text-5xl">
              Satu Peta, Seribu Manfaat, Untuk Bandung Bebas Sampah
            </h1>
            <p className="max-w-[56ch] text-base leading-relaxed text-[#4B5E5B]">
              Pantau TPS terdekat, atur jadwal angkut agar bebas antrean dan hemat BBM, laporkan
              sampah liar di sekitarmu, serta cek nilai ekonomi daur ulangnya dalam satu langkah.
            </p>
            <HeroCtaButtons />
          </div>

          {/* Kartu 4 KPI Bawah dengan Tautan Sumber Resmi — 2x2 rapi tanpa overflow di HP */}
          <dl className="mt-10 grid grid-cols-2 overflow-hidden rounded-2xl border border-[#D1DDD9] bg-white/95 shadow-sm backdrop-blur-sm sm:mt-12 lg:grid-cols-4 lg:divide-x lg:divide-[#D1DDD9]">
            <div className="flex min-w-0 flex-col gap-2 border-r border-b border-[#D1DDD9] p-3.5 sm:flex-row sm:items-start sm:gap-3.5 sm:p-5 lg:border-r-0 lg:border-b-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53] sm:mt-0.5 sm:h-9 sm:w-9">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dd className="text-xl font-extrabold tabular-nums text-[#1B2A28] sm:text-2xl">
                  <RollingNumber value={tpsCount} />
                </dd>
                <dt className="text-[11px] font-semibold leading-snug text-[#1B2A28] sm:text-xs">Total TPS Terpetakan</dt>
                <a
                  href="https://opendata.bandung.go.id/pencarian?organization=dinas_lingkungan_hidup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 font-mono text-[10px] font-medium text-[#1D5C53] hover:underline underline-offset-2 sm:text-[11px]"
                >
                  <span className="truncate">DLH Bandung 2025</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-2 border-b border-[#D1DDD9] p-3.5 sm:flex-row sm:items-start sm:gap-3.5 sm:p-5 lg:border-b-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53] sm:mt-0.5 sm:h-9 sm:w-9">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dd className="text-xl font-extrabold tabular-nums text-[#1B2A28] sm:text-2xl">
                  <RollingNumber value={kelurahanCount} />
                </dd>
                <dt className="text-[11px] font-semibold leading-snug text-[#1B2A28] sm:text-xs">Kelurahan &amp; Desa</dt>
                <a
                  href="https://satudata.bandungkab.go.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 font-mono text-[10px] font-medium text-[#1D5C53] hover:underline underline-offset-2 sm:text-[11px]"
                >
                  <span className="truncate">BIG &amp; Kemendagri</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-2 border-r border-[#D1DDD9] p-3.5 sm:flex-row sm:items-start sm:gap-3.5 sm:p-5 lg:border-r-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309] sm:mt-0.5 sm:h-9 sm:w-9">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dd className="text-xl font-extrabold tabular-nums text-[#1B2A28] sm:text-2xl">
                  <RollingNumber value={KOTA_BANDUNG_2025_SUMMARY.avgDailyTonPerDay} decimals={1} />{" "}
                  <span className="text-[11px] font-bold text-[#4B5E5B] sm:text-xs">t/hr</span>
                </dd>
                <dt className="text-[11px] font-semibold leading-snug text-[#1B2A28] sm:text-xs">Timbulan Sampah</dt>
                <a
                  href="https://opendata.bandung.go.id/dataset/jumlah-produksi-sampah-menurut-jenisnya-di-kota-bandung"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 font-mono text-[10px] font-medium text-[#1D5C53] hover:underline underline-offset-2 sm:text-[11px]"
                >
                  <span className="truncate">Open Data DLH 2025</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-2 p-3.5 sm:flex-row sm:items-start sm:gap-3.5 sm:p-5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53] sm:mt-0.5 sm:h-9 sm:w-9">
                <Leaf className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dd className="text-xl font-extrabold tabular-nums text-[#1D5C53] sm:text-2xl">
                  <RollingNumber value={KOTA_BANDUNG_2025_SUMMARY.managedPercent} decimals={1} suffix="%" />
                </dd>
                <dt className="text-[11px] font-semibold leading-snug text-[#1B2A28] sm:text-xs">Sampah Terkelola</dt>
                <a
                  href="https://opendata.bandung.go.id/dataset/jumlah-capaian-penanganan-sampah-di-kota-bandung"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 font-mono text-[10px] font-medium text-[#1D5C53] hover:underline underline-offset-2 sm:text-[11px]"
                >
                  <span className="truncate">Capaian DLH 2025</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. TENTANG KAMI: AKAR MASALAH & PERBANDINGAN SEBELUM–SESUDAH */}
      <ProblemSolutionSection />

      {/* 3. PANDUAN & EMPAT ALUR MUDAH */}
      <OperationalPillars pins={pillarPins} sarimuktiRit2025={sarimuktiRit2025} />

      {/* 4. FAQ */}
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
