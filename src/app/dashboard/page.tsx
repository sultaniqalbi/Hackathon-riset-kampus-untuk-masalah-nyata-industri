import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLE_LABELS } from "@/lib/roles";
import { DashboardClient } from "@/features/dashboard/DashboardClient";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";

export const metadata: Metadata = {
  title: "Dashboard TPS",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&next=/dashboard");
  }
  const role: Role = session.user.role;

  const [tpsRows, kelurahanCount] = await Promise.all([
    prisma.tps.findMany({
      orderBy: { code: "asc" },
      select: {
        id: true,
        code: true,
        name: true,
        address: true,
        kecamatan: true,
        kabupatenKode: true,
        currentVolumeKg: true,
        maxCapacityKg: true,
        recycledTotalKg: true,
        trustScore: true,
        dataSource: true,
      },
    }),
    prisma.kelurahan.count(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
              Ringkasan Operasional · {ROLE_LABELS[role]}
            </span>
            <DataSourceBadge source="REAL_OPEN_DATA" label="Lokasi TPS: Data Resmi" />
            <DataSourceBadge source="SIMULATED_DUMMY" label="Volume Harian: Data Simulasi" />
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1B2A28]">
            Daftar Seluruh TPS Kota &amp; Kabupaten Bandung
          </h1>
          <p className="mt-1 text-sm text-[#4B5E5B]">
            Tampilan kolom dan tombol aksi menyesuaikan hak akses peran Anda secara otomatis.
          </p>
        </div>
      </div>

      <DashboardClient rows={tpsRows} role={role} kelurahanCount={kelurahanCount} />
    </div>
  );
}
