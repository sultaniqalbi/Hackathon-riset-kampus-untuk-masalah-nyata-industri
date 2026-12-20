import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Ketentuan Layanan | BandungBersih GIS (GeoSirkul)",
  description:
    "Ketentuan penggunaan platform geospasial pengelolaan sampah BandungBersih GIS / GeoSirkul.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#D1DDD9] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1D5C53]">
            Legal &amp; Layanan
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#1B2A28]">
            Ketentuan Layanan
          </h1>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-[#D1DDD9] bg-white px-3 py-1.5 text-sm font-medium text-[#1B2A28] hover:border-[#1D5C53]"
        >
          Kembali ke Beranda
        </Link>
      </div>

      <div className="space-y-6 rounded-2xl border border-[#D1DDD9] bg-white p-6 text-sm leading-relaxed text-[#4B5E5B]">
        <section>
          <h2 className="text-base font-semibold text-[#1B2A28]">
            1. Tujuan Platform
          </h2>
          <p className="mt-1.5">
            <strong className="text-[#1B2A28]">BandungBersih GIS (GeoSirkul)</strong>{" "}
            menyediakan pemantauan kapasitas TPS, pemetaan kelurahan, pelaporan titik
            sampah liar, penjadwalan angkutan TPA, serta rekomendasi daur ulang untuk
            mendukung pengelolaan sampah di wilayah Bandung Raya.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1B2A28]">
            2. Kewajiban Pengguna
          </h2>
          <p className="mt-1.5">
            Pengguna wajib menyampaikan laporan lokasi sampah liar secara akurat dan
            tidak mengunggah konten yang melanggar hukum, spam, atau data palsu. Akun
            dengan aktivitas penyalahgunaan dapat dinonaktifkan oleh administrator.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1B2A28]">
            3. Transparansi Data Resmi vs. Simulasi
          </h2>
          <p className="mt-1.5">
            Data batas wilayah administratif dan daftar TPS bersumber dari dataset
            terbuka resmi, sedangkan sebagian angka volume harian, tiket truk, dan
            katalog marketplace dapat berupa data simulasi operasional sesuai label
            sumber data pada masing-masing modul.
          </p>
        </section>
      </div>
    </div>
  );
}
