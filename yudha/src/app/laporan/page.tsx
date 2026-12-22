import type { Metadata } from "next";
import Link from "next/link";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { LaporanClient } from "@/features/reports/LaporanClient";

export const metadata: Metadata = {
  title: "Laporan & Peringkat TPS",
};

export const dynamic = "force-dynamic";

export default async function LaporanPage() {
  const session = await auth();
  const role = session?.user?.role;
  const allowed =
    !!session?.user &&
    (role === Role.PEMANTAU || role === Role.ADMIN_TPS || role === Role.SUPER_ADMIN);

  if (!allowed || !session?.user || !role) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <div className="rounded-xl border border-[#CBD7D3] bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-[#142220]">Akses Khusus Pemantau, Admin TPS &amp; Super Admin</h1>
          <p className="mt-2 text-sm text-[#485B57]">
            Halaman peringkat kinerja TPS, ekspor PDF/CSV, dan pengelolaan laporan masuk hanya untuk petugas berwenang.
          </p>
          <Link
            href="/?login=1&next=/laporan"
            className="mt-6 inline-flex min-h-[48px] items-center rounded-md bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#92400E]"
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
    <DashboardShell
      user={{
        name: session.user.name || "Petugas",
        email: session.user.email || "",
        role,
      }}
    >
      <div className="space-y-6">
        <div className="border-b border-[#CBD7D3] pb-4">
          <h1 className="section-title text-balance text-[#142220]">
            Peringkat kinerja TPS dan laporan masuk warga
          </h1>
          <p className="mt-1.5 max-w-[64ch] text-sm text-[#485B57]">
            Pantau antrean laporan publik, hubungi pelapor bila diperlukan, dan unduh ringkasan kinerja TPS.
          </p>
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
            reporterName: r.reporterName || r.reporter?.name || "Warga Bandung",
            reporterPhone: r.reporterPhone || null,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
