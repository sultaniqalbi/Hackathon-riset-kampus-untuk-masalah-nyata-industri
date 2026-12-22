import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AiRecommenderClient } from "@/features/ai/AiRecommenderClient";
import { DataSourceTag } from "@/components/ui/DataSourceTag";

export const metadata: Metadata = {
  title: "AI Rekomendasi Daur Ulang",
  description:
    "Klasifikasi sampah lokal dan rekomendasi produk olahan bernilai ekonomi berbasis pedoman KLHK & Bank Sampah.",
};

export const dynamic = "force-dynamic";

export default async function AiRecommenderPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#D1DDD9] bg-white p-6 sm:p-8">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#D1DDD9] bg-[#E6F2EF] text-[#1D5C53]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28]">
            Masuk Dulu untuk Memakai AI Daur Ulang
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5E5B]">
            Fitur deteksi jenis sampah dan rekomendasi produk olahan dapat digunakan tanpa batas
            harian setelah Anda masuk ke akun GeoSirkul.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login?next=/rekomendasi-ai"
              className="btn-tactile inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#D97706] px-5 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              Masuk ke Akun
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#1D5C53] bg-white px-5 text-sm font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Pengguna",
        email: session.user.email || "",
        role: session.user.role,
      }}
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-[#D1DDD9] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
              AI Deteksi &amp; Rekomendasi Daur Ulang
            </h1>
            <span className="rounded-md border border-[#1D5C53]/25 bg-[#E6F2EF] px-2.5 py-1 text-xs font-bold text-[#1D5C53]">
              Akses Penuh · Tanpa Batas Harian
            </span>
          </div>
          <p className="max-w-[65ch] text-sm leading-relaxed text-[#4B5E5B]">
            Unggah foto atau centang jenis sampah untuk mendapatkan rekomendasi produk olahan lokal
            beserta perkiraan nilai ekonominya.
          </p>
          <DataSourceTag
            source="Aturan Daur Ulang SIPSN KLHK & Pola Visual TrashNet / Garbage Classification"
            date="2025"
            kind="REAL_OPEN_DATA"
          />
        </div>

        <AiRecommenderClient />
      </div>
    </DashboardShell>
  );
}
