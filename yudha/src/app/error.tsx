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
    <div className="mx-auto max-w-xl px-5 py-16">
      <div className="rounded-xl border border-[#CBD7D3] bg-white p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-[#FEF2F2] text-[#B91C1C]">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-balance text-2xl font-bold text-[#142220]">
          Terjadi kendala saat memuat halaman
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#485B57]">
          Sistem tidak dapat memproses permintaan ini untuk sementara. Coba muat ulang halaman
          atau kembali ke beranda GeoSirkul.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#92400E]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[48px] items-center rounded-md border border-[#CBD7D3] bg-white px-5 py-2.5 text-sm font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
