"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GeoSirkul] Route error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-8 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C]">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-balance text-2xl font-extrabold text-[#1B2A28]">
          Terjadi Kendala Saat Memuat Halaman
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5E5B]">
          Sistem tidak dapat memproses permintaan ini untuk sementara. Coba muat ulang halaman
          atau kembali ke beranda GeoSirkul.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[48px] items-center rounded-lg border border-[#1D5C53] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
