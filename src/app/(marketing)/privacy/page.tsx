import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privasi dan Keamanan Data",
  description:
    "Kebijakan privasi dan keamanan data akun, laporan warga, dan data geospasial pada GeoSirkul.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-col items-start gap-3 border-b border-[#D1DDD9] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#1D5C53]">
            Legal &amp; Privasi
          </p>
          <h1 className="mt-1 text-balance text-2xl font-bold tracking-tight text-[#1B2A28] sm:text-3xl">
            Privasi dan Keamanan Data
          </h1>
        </div>
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg border border-[#D1DDD9] bg-white px-3.5 py-2 text-sm font-medium text-[#1B2A28] hover:border-[#1D5C53]"
        >
          Kembali ke Beranda
        </Link>
      </div>

      <div className="space-y-6 rounded-2xl border border-[#D1DDD9] bg-white p-6 text-sm leading-relaxed text-[#4B5E5B]">
        <section>
          <h2 className="text-base font-semibold text-[#1B2A28]">
            1. Data yang Dikumpulkan
          </h2>
          <p className="mt-1.5">
            Saat Anda masuk menggunakan email atau Google OAuth pada{" "}
            <strong className="text-[#1B2A28]">GeoSirkul</strong>,
            sistem hanya menyimpan nama, alamat email, dan pengenal akun Google untuk
            keperluan autentikasi sesi dan penentuan hak akses peran (Warga, Admin TPS,
            Pemantau DLH/KLHK, atau Super Admin).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1B2A28]">
            2. Penggunaan Data Laporan &amp; Geospasial
          </h2>
          <p className="mt-1.5">
            Laporan titik sampah liar dan foto bukti yang dikirimkan oleh warga
            digunakan untuk pemetaan kebersihan wilayah Kota dan Kabupaten Bandung serta
            tindak lanjut petugas TPS/DLH. Data batas wilayah dan lokasi TPS berasal dari
            sumber terbuka resmi yang tercantum di halaman sistem.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[#1B2A28]">
            3. Keamanan &amp; Penyimpanan
          </h2>
          <p className="mt-1.5">
            Kami tidak menjual atau membagikan data pribadi pengguna kepada pihak ketiga
            untuk tujuan komersial. Permintaan penghapusan akun atau data laporan dapat
            diajukan kepada pengelola sistem melalui kontak tim pada halaman beranda.
          </p>
        </section>
      </div>
    </div>
  );
}
