import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { LaporSampahClient } from "@/features/reports/LaporSampahClient";

export const metadata: Metadata = {
  title: "Lapor Sampah Liar",
};

export const dynamic = "force-dynamic";

export default async function LaporSampahPage() {
  const session = await auth();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <span className="inline-block rounded-md bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Pelaporan Titik Sampah Warga
        </span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1B2A28]">
          Laporkan Titik Sampah Liar / Sungai
        </h1>
        <p className="mt-1 text-sm text-[#4B5E5B]">
          Laporan yang Anda kirim otomatis dipetakan pada Peta Titik Sampah Liar dan diteruskan ke DLH &amp; Admin TPS.
        </p>
      </div>

      {session?.user ? (
        <LaporSampahClient />
      ) : (
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-8 text-center">
          <h2 className="text-lg font-bold text-[#1B2A28]">Masuk Terlebih Dahulu untuk Mengirim Laporan</h2>
          <p className="mt-1 text-sm text-[#4B5E5B]">Gunakan akun Warga atau akun Google untuk melaporkan titik sampah liar.</p>
          <Link
            href="/?login=1&next=/lapor-sampah"
            className="mt-5 inline-flex min-h-[48px] items-center rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
          >
            Masuk sebagai Warga
          </Link>
        </div>
      )}
    </div>
  );
}
