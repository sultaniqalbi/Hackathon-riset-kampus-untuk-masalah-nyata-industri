import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Home, LogIn, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "401 Sesi Berakhir",
  robots: { index: false, follow: false },
};

export default function SesiBerakhirPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-140px)] max-w-xl items-center px-4 py-12">
      <div className="w-full overflow-hidden rounded-xl border border-[#D1DDD9] bg-white text-center shadow-sm">
        <div className="h-1.5 w-full bg-[#D97706]" />
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex justify-center" aria-hidden="true">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-xl border border-[#FDE68A] bg-[#FEF3C7]">
              <Clock className="h-9 w-9 text-[#B45309]" />
              <span className="absolute -bottom-2 rounded-md bg-[#D97706] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tracking-wider text-[#1B2A28]">
                401
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
              Sesi Masuk Anda Telah Berakhir
            </h1>
            <p className="text-sm leading-relaxed font-medium text-[#4B5E5B]">
              Demi melindungi akun dan data operasional GeoSirkul, sesi login ditutup otomatis
              setelah tidak aktif atau terputus jaringan lebih dari <strong>5 menit</strong>.
              Silakan masuk kembali untuk melanjutkan.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
            <Link
              href="/?login=1"
              className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-6 py-3 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06] sm:w-auto"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Masuk Kembali</span>
            </Link>

            <Link
              href="/"
              className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-5 py-3 text-sm font-bold text-[#1B2A28] hover:border-[#1D5C53] hover:bg-[#E6F2EF] sm:w-auto"
            >
              <Home className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
              <span>Ke Beranda</span>
            </Link>

            <a
              href="https://wa.me/6281200001001"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#1D5C53]/30 bg-[#E6F2EF] px-5 py-3 text-sm font-bold text-[#1D5C53] hover:bg-[#D1DDD9] sm:w-auto"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Bantuan Admin</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
