import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Database, FileCheck2, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Kredibilitas & Sumber Data",
  description:
    "Transparansi sumber data resmi, pemetaan batas wilayah, batasan simulasi, dan metodologi yang digunakan oleh platform GeoSirkul Bandung Raya.",
};

const DATA_SOURCES = [
  {
    name: "Open Data Kota Bandung (DLH) & envbandung",
    scope:
      "Daftar & koordinat 154 TPS Kota Bandung, cakupan resmi RW/kelurahan (sumberSampah), aliran masuk/angkut harian, produksi sampah per jenis (2018–2025), serta capaian penanganan bulanan (2017–2025).",
    period: "2017–2025",
    kind: "Data Terbuka Resmi",
    href: "https://opendata.bandung.go.id/organisasi/dinas_lingkungan_hidup",
  },
  {
    name: "Satu Data Kabupaten Bandung",
    scope:
      "Potensi timbulan & sampah dikelola Kab. Bandung (DLH/081) serta ketersediaan TPS tingkat desa (270 desa, 210 ada / 60 belum ada).",
    period: "2021–2025",
    kind: "Data Terbuka Resmi",
    href: "https://satudata.bandungkab.go.id/",
  },
  {
    name: "Galura / Open Data Jawa Barat (TPA Sarimukti)",
    scope:
      "API JSON publik tonase bulanan (144 baris, 2023–2025) dan ritasi bulanan (96 baris, 2024–2025) sampah masuk TPA Sarimukti untuk kalibrasi faktor musiman 30 hari.",
    period: "2023–2025",
    kind: "Data Terbuka Resmi",
    href: "https://galura.jabarprov.go.id/dataset/jumlah-tonase-sampah-masuk-ke-tempat-pembuangan-akhir-sarimukti-area-bandung-raya-berdasarkan-periode-bulan-di-jawa-barat",
  },
  {
    name: "SIPSN — Kementerian Lingkungan Hidup (KLH/BPLH)",
    scope:
      "Statistik nasional timbulan & capaian pengelolaan sampah (Kota Bandung 1.574 tpd; Kab. Bandung 1.762 tpd) serta pedoman daur ulang & nilai ekonomi Bank Sampah.",
    period: "2025–2026",
    kind: "Referensi Nasional",
    href: "https://sampahnasional.kemenlh.go.id/",
  },
  {
    name: "BIG & Kemendagri (Batas Administratif & DEM)",
    scope:
      "Poligon 431 kelurahan/desa Kota & Kab. Bandung (Kepmendagri 2025), peta dasar OpenStreetMap, rute OSRM, serta elevasi AWS Terrarium DEM untuk kemiringan lereng akses truk.",
    period: "2025–2026",
    kind: "Data Spasial Resmi",
    href: "https://tanahair.indonesia.go.id/",
  },
  {
    name: "TrashNet (Stanford) & Garbage Classification 12-Class",
    scope:
      "Dataset visi terbuka 8 kategori material sampah sebagai acuan klasifikasi foto pada fitur AI Daur Ulang (/rekomendasi-ai).",
    period: "Terbuka",
    kind: "Dataset Visi Terbuka",
    href: "https://github.com/garythung/trashnet",
  },
] as const;

const TRANSPARENCY_AUDIT = [
  {
    feature: "Titik TPS, Batas 431 Wilayah, Cakupan 124 Kelurahan Kota Bandung, Laporan Warga + Bukti, Input Setoran, QR Truk & Ekspor PDF",
    status: "REAL DATA & LIVE DB",
    badgeClass: "bg-[#E6F2EF] text-[#1D5C53]",
    note: "Bersumber langsung dari Open Data pemerintah & PostgreSQL Supabase (bukan data karangan).",
  },
  {
    feature: "Pemetaan 307 Desa/Kelurahan Lainnya & Prediksi 30 Hari TPS",
    status: "ESTIMASI TERKALIBRASI",
    badgeClass: "bg-[#FEF3C7] text-[#B45309]",
    note: "Karena DLH Kab. Bandung belum merilis SK cakupan desa per TPS dan tidak ada sensor IoT publik per TPS, wilayah non-terdaftar memakai jarak terdekat (Haversine) dan proyeksi 30 hari dikalibrasi dari rasio DLH × faktor musiman Galura 2023–2025.",
  },
  {
    feature: "Pemantauan CCTV Bak TPS (/cctv)",
    status: "SIMULASI / DUMMY VISUAL",
    badgeClass: "bg-[#FEE2E2] text-[#B91C1C]",
    note: "DLH tidak mempublikasikan stream CCTV bak TPS/TPA ke publik. Modul /cctv memakai 3 ilustrasi status (Aman <70%, Waspada 70–89%, Kritis ≥90%) yang berubah otomatis mengikuti persentase kapasitas TPS di database.",
  },
  {
    feature: "Nomor WhatsApp Kontak Resmi (08xx-xxxx-xxxx)",
    status: "PLACEHOLDER DEMO",
    badgeClass: "bg-[#F1F5F4] text-[#4B5E5B]",
    note: "Nomor kontak disamarkan dengan format 08xx-xxxx-xxxx di antarmuka publik demi menjaga privasi nomor pribadi selama demonstrasi.",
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
            GeoSirkul memisahkan secara tegas antara dataset publik resmi instansi pemerintah,
            estimasi berbasis rumus terkalibrasi, dan simulasi visual demonstrasi agar setiap angka
            dapat diperiksa dan dipertanggungjawabkan ke sumber aslinya.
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
            Koordinat 157 TPS, batas 431 kelurahan/desa, cakupan RW DLH, dan tonase TPA Sarimukti
            dirujuk langsung dari portal data pemerintah daerah &amp; pusat.
          </p>
        </div>

        <div className="rounded-xl border border-[#D1DDD9] bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-sm font-bold text-[#1B2A28]">Pemisahan Simulasi</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5E5B]">
            Angka yang belum tersedia dari sumber resmi tidak dikarang; simulasi visual (`/cctv`)
            dan placeholder kontak selalu dicatat secara terbuka.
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

      {/* Audit Keterbukaan Status Data */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold tracking-tight text-[#1B2A28]">
          Audit Status Data &amp; Batasan Simulasi
        </h2>
        <div className="divide-y divide-[#D1DDD9] rounded-xl border border-[#D1DDD9] bg-white">
          {TRANSPARENCY_AUDIT.map((row) => (
            <div key={row.feature} className="space-y-1.5 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${row.badgeClass}`}>
                  {row.status}
                </span>
                <h3 className="text-sm font-bold text-[#1B2A28]">{row.feature}</h3>
              </div>
              <p className="max-w-[75ch] text-xs leading-relaxed text-[#4B5E5B]">{row.note}</p>
            </div>
          ))}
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
