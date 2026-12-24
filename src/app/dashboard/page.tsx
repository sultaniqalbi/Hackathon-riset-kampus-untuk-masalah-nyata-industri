import type { Metadata } from "next";
import { Role, ReportStatus, TicketStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DashboardClient } from "@/features/dashboard/DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&next=/dashboard");
  }
  const role: Role = session.user.role;
  const userName = session.user.name || "Pengguna";
  const userEmail = session.user.email || "";
  const { q = "" } = await searchParams;

  const isAdminTps = role === Role.ADMIN_TPS;
  const tpsWhere = isAdminTps
    ? { id: session.user.assignedTpsId ?? "__unassigned__" }
    : undefined;

  const tpsRows = await prisma.tps.findMany({
    where: tpsWhere,
    orderBy: { code: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
      address: true,
      kecamatan: true,
      kabupatenKode: true,
      lat: true,
      lng: true,
      currentVolumeKg: true,
      maxCapacityKg: true,
      recycledTotalKg: true,
      trustScore: true,
      dataSource: true,
    },
  });

  const reportWhere = isAdminTps
    ? { OR: [{ assignedTpsId: session.user.assignedTpsId ?? "__unassigned__" }, { assignedTpsId: null }] }
    : role === Role.WARGA
      ? { reporterId: session.user.id }
      : undefined;

  const [kelurahanCount, reportRows, activeTrucks] = await Promise.all([
    prisma.kelurahan.count(),
    prisma.illegalDumpReport.findMany({
      where: reportWhere,
      select: { status: true, reporterId: true, createdAt: true },
    }),
    prisma.truckTicket.count({
      where: {
        status: { in: [TicketStatus.BOOKED, TicketStatus.ON_THE_WAY, TicketStatus.AT_TPA] },
        ...(isAdminTps ? { tpsId: session.user.assignedTpsId ?? "__unassigned__" } : {}),
      },
    }),
  ]);

  let pendingReports = 0;
  let overdueSlaReports = 0;
  let inProgressReports = 0;
  let doneReports = 0;
  let myReportsTotal = 0;
  let myReportsInProgress = 0;
  let myReportsDone = 0;
  const slaCutoffMs = Date.now() - 48 * 60 * 60 * 1000;

  for (const r of reportRows) {
    if (r.status === ReportStatus.BARU) {
      pendingReports++;
      if (r.createdAt.getTime() < slaCutoffMs) overdueSlaReports++;
    }
    else if (r.status === ReportStatus.DIPROSES) inProgressReports++;
    else if (r.status === ReportStatus.SELESAI) doneReports++;

    if (r.reporterId === session.user.id) {
      myReportsTotal++;
      if (r.status === ReportStatus.DIPROSES) myReportsInProgress++;
      else if (r.status === ReportStatus.SELESAI) myReportsDone++;
    }
  }

  return (
    <DashboardShell user={{ name: userName, email: userEmail, role }}>
      <DashboardClient
        rows={tpsRows}
        role={role}
        userName={userName}
        kelurahanCount={kelurahanCount}
        initialQuery={q}
        metrics={{
          totalReports: reportRows.length,
          pendingReports,
          overdueSlaReports,
          inProgressReports,
          doneReports,
          activeTrucks,
          myReportsTotal,
          myReportsInProgress,
          myReportsDone,
        }}
      />
    </DashboardShell>
  );
}
