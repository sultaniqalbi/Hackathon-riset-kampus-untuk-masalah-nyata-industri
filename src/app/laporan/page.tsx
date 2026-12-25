import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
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
      <ForbiddenCard
        isGuest={!session?.user}
        userRole={role ?? null}
        requiredRoleLabel="Pemantau DLH / Admin TPS"
        nextPath="/laporan"
      />
    );
  }

  const canViewRanking = role === Role.PEMANTAU || role === Role.SUPER_ADMIN;
  // Fail-closed: ADMIN_TPS wajib terkunci ke assignedTpsId miliknya (tanpa fallback semua laporan bila null)
  const reportWhere =
    role === Role.ADMIN_TPS
      ? { assignedTpsId: session.user.assignedTpsId ?? "__unassigned__" }
      : undefined;

  const [tpsList, reports] = await Promise.all([
    canViewRanking ? prisma.tps.findMany({ orderBy: { code: "asc" } }) : Promise.resolve([]),
    prisma.illegalDumpReport.findMany({
      where: reportWhere,
      orderBy: { createdAt: "desc" },
      include: {
        reporter: { select: { name: true } },
        handledBy: { select: { name: true } },
        assignedTps: { select: { name: true } },
      },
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
        <div>
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] lg:text-3xl">
            {canViewRanking
              ? "Peringkat Kinerja TPS, Ekspor Laporan & Terima Laporan Warga"
              : "Terima Laporan Warga Masuk"}
          </h1>
          <p className="mt-1 text-sm text-[#4B5E5B]">
            {canViewRanking
              ? "Pantau antrean laporan publik, hubungi pelapor bila diperlukan, dan unduh ringkasan kinerja TPS."
              : "Tinjau antrean laporan sampah liar dari warga dan perbarui status tindak lanjutnya."}
          </p>
        </div>

        <LaporanClient
          role={role}
          rankedTps={rankedTps}
          initialReports={reports.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            locationName: r.locationName,
            riverOrArea: r.riverOrArea,
            photoUrl: r.photoUrl,
            status: r.status,
            processProofUrl: r.processProofUrl,
            processNote: r.processNote,
            processedAt: r.processedAt ? r.processedAt.toISOString() : null,
            resolvedProofUrl: r.resolvedProofUrl,
            resolvedNote: r.resolvedNote,
            resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : null,
            handledByName: r.handledBy?.name || null,
            assignedTpsName: r.assignedTps?.name || null,
            assignedTpsDistanceKm: r.assignedTpsDistanceKm ?? null,
            assignedTpsRadiusKm: r.assignedTpsRadiusKm ?? null,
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
