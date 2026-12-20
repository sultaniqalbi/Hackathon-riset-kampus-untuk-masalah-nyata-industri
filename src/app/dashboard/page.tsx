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

  const [
    tpsRows,
    kelurahanCount,
    totalReports,
    pendingReports,
    inProgressReports,
    doneReports,
    activeTrucks,
    myReportsTotal,
    myReportsInProgress,
    myReportsDone,
  ] = await Promise.all([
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
    prisma.illegalDumpReport.count(),
    prisma.illegalDumpReport.count({ where: { status: ReportStatus.BARU } }),
    prisma.illegalDumpReport.count({ where: { status: ReportStatus.DIPROSES } }),
    prisma.illegalDumpReport.count({ where: { status: ReportStatus.SELESAI } }),
    prisma.truckTicket.count({
      where: { status: { in: [TicketStatus.BOOKED, TicketStatus.ON_THE_WAY, TicketStatus.AT_TPA] } },
    }),
    prisma.illegalDumpReport.count({ where: { reporterId: session.user.id } }),
    prisma.illegalDumpReport.count({
      where: { reporterId: session.user.id, status: ReportStatus.DIPROSES },
    }),
    prisma.illegalDumpReport.count({
      where: { reporterId: session.user.id, status: ReportStatus.SELESAI },
    }),
  ]);

  return (
    <DashboardShell user={{ name: userName, email: userEmail, role }}>
      <DashboardClient
        rows={tpsRows}
        role={role}
        userName={userName}
        kelurahanCount={kelurahanCount}
        initialQuery={q}
        metrics={{
          totalReports,
          pendingReports,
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
