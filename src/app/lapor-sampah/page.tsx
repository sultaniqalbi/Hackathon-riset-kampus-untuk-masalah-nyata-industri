import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { LaporSampahClient } from "@/features/reports/LaporSampahClient";

export const metadata: Metadata = {
  title: "Lapor Sampah",
  description: "Formulir pelaporan titik sampah liar dan sungai Bandung Raya (wajib masuk akun).",
};

export const dynamic = "force-dynamic";

export default async function LaporSampahPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#D1DDD9] bg-white p-6 sm:p-8">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#D1DDD9] bg-[#E6F2EF] text-[#1D5C53]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28]">
            Masuk Dulu untuk Mengirim Laporan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5E5B]">
            Setiap laporan sampah liar wajib menggunakan akun GeoSirkul agar identitas pelapor dan
            kuota harian (maksimal 5 laporan per hari) tercatat rapi untuk tindak lanjut petugas.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login?next=/lapor-sampah"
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

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { userNumber: true, name: true },
  });

  return (
    <DashboardShell
      user={{
        name: dbUser?.name || session.user.name || "Warga",
        email: session.user.email || "",
        role: session.user.role,
      }}
    >
      <div className="mx-auto max-w-3xl">
        <LaporSampahClient
          defaultReporterName={dbUser?.name || session.user.name || ""}
          initialUserNumber={dbUser?.userNumber ?? session.user.userNumber ?? null}
        />
      </div>
    </DashboardShell>
  );
}
