import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi pengelolaan data akun, laporan warga, dan data geospasial pada GeoSirkul.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-6 lg:py-12">
      <header className="split-bar mb-8 border-b border-[#CBD7D3] pb-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#165249]">Legal dan Privasi</p>
          <h1 className="section-title mt-1 text-balance text-[#142220]">Kebijakan Privasi</h1>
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
          <h2 className="text-base font-bold text-[#142220]">1. Data yang Dikumpulkan</h2>
          <p className="mt-2 max-w-[64ch]">
            Saat Anda masuk menggunakan email atau Google OAuth pada{" "}
            <strong className="text-[#142220]">GeoSirkul</strong>, sistem hanya menyimpan nama,
            alamat email, dan pengenal akun Google untuk keperluan autentikasi sesi dan penentuan
            hak akses peran (Warga, Admin TPS, Pemantau DLH/KLHK, atau Super Admin).
          </p>
        </section>

        <section className="py-5">
          <h2 className="text-base font-bold text-[#142220]">
            2. Penggunaan Data Laporan &amp; Geospasial
          </h2>
          <p className="mt-2 max-w-[64ch]">
            Laporan titik sampah liar dan foto bukti yang dikirimkan oleh warga digunakan untuk
            pemetaan kebersihan wilayah Kota dan Kabupaten Bandung serta tindak lanjut petugas
            TPS/DLH. Data batas wilayah dan lokasi TPS berasal dari sumber terbuka resmi yang
            tercantum di halaman sistem.
          </p>
        </section>

        <section className="py-5">
          <h2 className="text-base font-bold text-[#142220]">3. Keamanan &amp; Penyimpanan</h2>
          <p className="mt-2 max-w-[64ch]">
            Kami tidak menjual atau membagikan data pribadi pengguna kepada pihak ketiga untuk
            tujuan komersial. Permintaan penghapusan akun atau data laporan dapat diajukan kepada
            pengelola sistem melalui kontak tim pada halaman beranda.
          </p>
        </section>
      </div>
    </div>
  );
}
