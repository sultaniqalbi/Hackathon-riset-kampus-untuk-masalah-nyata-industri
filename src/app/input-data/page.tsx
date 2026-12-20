import type { Metadata } from "next";
import Link from "next/link";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { InputDataClient } from "@/features/input-data/InputDataClient";

export const metadata: Metadata = {
  title: "Input Data Setoran",
};

export const dynamic = "force-dynamic";

export default async function InputDataPage() {
  const session = await auth();
  const role = session?.user?.role;
  const allowed = !!session?.user && (role === Role.ADMIN_TPS || role === Role.SUPER_ADMIN);

  if (!allowed || !session?.user || !role) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-8 text-center">
          <h1 className="text-2xl font-extrabold text-[#1B2A28]">Akses Khusus Admin TPS &amp; Super Admin</h1>
          <p className="mt-2 text-sm text-[#4B5E5B]">
            Halaman input setoran harian dan unggah CSV hanya dapat diakses oleh petugas TPS yang terverifikasi.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/?login=1&next=/input-data"
              className="inline-flex min-h-[48px] items-center rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
            >
              Masuk sebagai Admin TPS
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center rounded-lg border border-[#1D5C53] px-5 py-2.5 text-sm font-semibold text-[#1D5C53] hover:bg-[#E6F2EF]"
            >
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tpsList = await prisma.tps.findMany({
    orderBy: { code: "asc" },
    select: { id: true, code: true, name: true, kecamatan: true },
  });
  const assigned = tpsList.find((t) => t.id === session?.user?.assignedTpsId);
  const lockedTpsCode = role === Role.ADMIN_TPS && assigned ? assigned.code : null;
  const visibleTpsList = lockedTpsCode ? tpsList.filter((t) => t.code === lockedTpsCode) : tpsList;

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Admin TPS",
        email: session.user.email || "",
        role,
      }}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] lg:text-3xl">
            Input Setoran Sampah Harian &amp; Bulk CSV
          </h1>
          <p className="mt-1 text-sm text-[#4B5E5B]">
            Setiap setoran yang masuk langsung memperbarui volume terkini TPS pada Dashboard dan Peta Geospasial.
          </p>
        </div>

        <InputDataClient
          tpsList={visibleTpsList}
          defaultTpsCode={assigned?.code ?? visibleTpsList[0]?.code ?? "TU001"}
          lockedTpsCode={lockedTpsCode}
        />
      </div>
    </DashboardShell>
  );
}
