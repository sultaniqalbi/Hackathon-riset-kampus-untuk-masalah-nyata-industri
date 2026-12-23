import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Database, FileCheck2, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Kredibilitas & Sumber Data",
  description:
    "Transparansi sumber data resmi, pemetaan batas wilayah, dan metodologi yang digunakan oleh platform GeoSirkul Bandung Raya.",
};

const DATA_SOURCES = [
  {
    name: "Open Data Kota Bandung (DLH)",
    scope: "Daftar & koordinat titik TPS, produksi sampah tahunan menurut jenis, serta capaian penanganan sampah Kota Bandung.",
    period: "2025",
    kind: "Data Terbuka Resmi",
    href: "https://opendata.bandung.go.id/pencarian?organization=dinas_lingkungan_hidup",
  },
  {
    name: "Satu Data Kabupaten Bandung",
    scope: "Informasi geografis, batas administratif desa/kelurahan, dan referensi layanan persampahan Kabupaten Bandung.",
    period: "2024–2025",
    kind: "Data Terbuka Resmi",
    href: "https://satudata.bandungkab.go.id/",
  },
  {
    name: "Galura / Open Data Jawa Barat",
    scope: "Catatan ritasi sampah menuju TPA Regional Sarimukti sebagai acuan tren beban pengangkutan Bandung Raya.",
    period: "2025",
    kind: "Data Terbuka Resmi",
    href: "https://galura.jabarprov.go.id/",
  },
  {
    name: "SIPSN — Kementerian Lingkungan Hidup (KLH/KLHK)",
    scope: "Standar pelaporan nasional timbulan, pengurangan, dan penanganan sampah non-open dumping.",
    period: "2025–2026",
    kind: "Referensi Nasional",
    href: "https://sampahnasional.kemenlh.go.id/",
  },
  {
    name: "BIG & Kemendagri (Batas Administratif)",
    scope: "Poligon 431 kelurahan/desa Kota dan Kabupaten Bandung serta elevasi kontur medan untuk visualisasi peta.",
    period: "2025",
    kind: "Data Spasial Resmi",
    href: "https://tanahair.indonesia.go.id/",
  },
] as const;

export default function KredibilitasDataPage() {
  return (
    <div className="mx-auto max-w-[1040px] space-y-10 px-4 py-10 sm:px-6 lg:py-14">
      <header className="space-y-4 border-b border-[#D1DDD9] pb-8">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1D5C53] hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#1D5C53]">Transparansi publik</p>
          <h1 className="section-title text-[#1B2A28]">Kredibilitas &amp; Sumber Data</h1>
          <p className="max-w-[68ch] text-sm leading-relaxed text-[#4B5E5B]">
            GeoSirkul memisahkan secara tegas antara dataset publik resmi instansi pemerintah dan
            simulasi pengujian operasional agar setiap angka di halaman publik dapat diperiksa
            kembali ke sumber aslinya.
          </p>
        </div>
      </header>

      {/* Prinsip Transparansi */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#D1DDD9] bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
            <Database className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-sm font-bold text-[#1B2A28]">Berbasis Portal Resmi</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5E5B]">
            Koordinat TPS, batas 431 kelurahan/desa, dan ringkasan timbulan sampah dirujuk langsung
            dari portal data pemerintah daerah &amp; pusat.
          </p>
        </div>

        <div className="rounded-xl border border-[#D1DDD9] bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-sm font-bold text-[#1B2A28]">Pemisahan Simulasi</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5E5B]">
            Angka yang belum tersedia dari sumber resmi tidak dikarang; fitur demonstrasi internal
            selalu dipisahkan dan diberi penanda jelas.
          </p>
        </div>

        <div className="rounded-xl border border-[#D1DDD9] bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-sm font-bold text-[#1B2A28]">Catatan Riset Lapangan</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5E5B]">
            Studi kasus kapasitas TPS 3R mengacu pada wawancara petugas TPS 3R Rancasari–Buahbatu
            serta layanan pengaduan DLH Kota Bandung (2025–2026).
          </p>
        </div>
      </section>

      {/* Daftar Sumber Resmi */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold tracking-tight text-[#1B2A28]">
          Daftar Sumber Data Utama
        </h2>
        <div className="divide-y divide-[#D1DDD9] rounded-xl border border-[#D1DDD9] bg-white">
          {DATA_SOURCES.map((src) => (
            <div
              key={src.href}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-[#1B2A28]">{src.name}</h3>
                  <span className="rounded-md bg-[#E6F2EF] px-2 py-0.5 text-[11px] font-semibold text-[#1D5C53]">
                    {src.kind}
                  </span>
                  <span className="font-mono text-[11px] text-[#4B5E5B]">{src.period}</span>
                </div>
                <p className="max-w-[65ch] text-xs leading-relaxed text-[#4B5E5B]">{src.scope}</p>
              </div>
              <a
                href={src.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tactile inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#1D5C53] bg-white px-3.5 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
              >
                <span>Kunjungi Sumber</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
