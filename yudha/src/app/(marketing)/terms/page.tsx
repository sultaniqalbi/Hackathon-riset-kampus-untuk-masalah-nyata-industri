import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Ketentuan Layanan",
  description: "Ketentuan penggunaan platform geospasial pengelolaan sampah GeoSirkul.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-6 lg:py-12">
      <header className="split-bar mb-8 border-b border-[#CBD7D3] pb-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#165249]">Legal dan Layanan</p>
          <h1 className="section-title mt-1 text-balance text-[#142220]">Ketentuan Layanan</h1>
        </div>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-md border border-[#CBD7D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
        >
          Kembali ke Beranda
        </Link>
      </header>

      <div className="divide-y divide-[#CBD7D3] border-b border-[#CBD7D3] text-sm leading-relaxed text-[#485B57]">
        <section className="py-5 first:pt-0">
          <h2 className="text-base font-bold text-[#142220]">1. Tujuan Platform</h2>
          <p className="mt-2 max-w-[64ch]">
            <strong className="text-[#142220]">GeoSirkul</strong> menyediakan pemantauan kapasitas
            TPS, pemetaan kelurahan, pelaporan titik sampah liar, penjadwalan angkutan TPA, serta
            rekomendasi daur ulang untuk mendukung pengelolaan sampah di wilayah Bandung Raya.
          </p>
        </section>

        <section className="py-5">
          <h2 className="text-base font-bold text-[#142220]">2. Kewajiban Pengguna</h2>
          <p className="mt-2 max-w-[64ch]">
            Pengguna wajib menyampaikan laporan lokasi sampah liar secara akurat dan tidak
            mengunggah konten yang melanggar hukum, spam, atau data palsu. Akun dengan aktivitas
            penyalahgunaan dapat dinonaktifkan oleh administrator.
          </p>
        </section>

        <section className="py-5">
          <h2 className="text-base font-bold text-[#142220]">
            3. Transparansi Data Resmi vs. Simulasi
          </h2>
          <p className="mt-2 max-w-[64ch]">
            Data batas wilayah administratif dan daftar TPS bersumber dari dataset terbuka resmi,
            sedangkan sebagian angka volume harian dan tiket truk dapat berupa data simulasi
            operasional sesuai label sumber data pada masing-masing modul.
          </p>
        </section>
      </div>
    </div>
  );
}
