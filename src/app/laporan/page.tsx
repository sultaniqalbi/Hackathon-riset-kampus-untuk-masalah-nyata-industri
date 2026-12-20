import type { Metadata } from "next";
import Link from "next/link";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LaporanClient } from "@/features/reports/LaporanClient";

export const metadata: Metadata = {
  title: "Laporan & Peringkat TPS",
};

export const dynamic = "force-dynamic";

export default async function LaporanPage() {
  const session = await auth();
  const role = session?.user?.role;
  const allowed = role === Role.PEMANTAU || role === Role.ADMIN_TPS || role === Role.SUPER_ADMIN;

  if (!allowed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-8 text-center">
          <h1 className="text-2xl font-extrabold text-[#1B2A28]">Akses Khusus Pemantau, Admin TPS &amp; Super Admin</h1>
          <p className="mt-2 text-sm text-[#4B5E5B]">
            Halaman peringkat kinerja TPS, ekspor PDF/CSV, dan pengelolaan laporan masuk hanya untuk petugas berwenang.
          </p>
          <Link
            href="/?login=1&next=/laporan"
            className="mt-6 inline-flex min-h-[48px] items-center rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
          >
            Masuk Sekarang
          </Link>
        </div>
      </div>
    );
  }

  const [tpsList, reports] = await Promise.all([
    prisma.tps.findMany({ orderBy: { code: "asc" } }),
    prisma.illegalDumpReport.findMany({
      orderBy: { createdAt: "desc" },
      include: { reporter: { select: { name: true } } },
    }),
  ]);

  const rankedTps = tpsList
    .map((t) => {
      const capRatio = t.currentVolumeKg / Math.max(t.maxCapacityKg, 1);
      const healthBonus = capRatio < 0.7 ? 20 : capRatio < 0.9 ? 10 : 0;
      const recycleBonus = Math.min(30, Math.round((t.recycledTotalKg / 30000) * 30));
      const score = Math.round(t.trustScore * 0.5 + healthBonus + recycleBonus);
      return {
        id: t.id,
        code: t.code,
        name: t.name,
        kecamatan: t.kecamatan,
        kabupatenKode: t.kabupatenKode,
        currentVolumeKg: t.currentVolumeKg,
        maxCapacityKg: t.maxCapacityKg,
        recycledTotalKg: t.recycledTotalKg,
        trustScore: t.trustScore,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div>
        <span className="inline-block rounded-md bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Laporan &amp; Evaluasi Kinerja
        </span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1B2A28]">
          Peringkat Kinerja TPS, Ekspor Laporan &amp; Terima Laporan Warga
        </h1>
      </div>

      <LaporanClient
        rankedTps={rankedTps}
        initialReports={reports.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          locationName: r.locationName,
          riverOrArea: r.riverOrArea,
          photoUrl: r.photoUrl,
          status: r.status,
          dataSource: r.dataSource,
          createdAt: r.createdAt.toISOString(),
          reporterName: r.reporter?.name ?? "Warga Bandung",
        }))}
      />
    </div>
  );
}
