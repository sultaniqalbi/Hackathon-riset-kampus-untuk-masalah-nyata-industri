import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
import { CctvBayMonitor, type CctvCameraRow } from "@/features/cctv/CctvBayMonitor";
import {
  CctvPortalAlertsClient,
  type TpsOverflowAlertRow,
} from "@/features/cctv/CctvPortalAlertsClient";
import { findNearestSafeTps, getCapacityInfo } from "@/lib/geo/bandung-math";

export const metadata: Metadata = {
  title: "CCTV AI 24 Jam (YOLOv8)",
  description:
    "Pemantauan kepenuhan TPS/TPA 24 jam berbasis YOLOv8, peringatan penuh, saran pengalihan TPS, dan sinyal penjemputan TPA.",
};

export const dynamic = "force-dynamic";

export default async function CctvPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&next=/cctv");
  }

  const role = session.user.role;
  const allowed =
    role === Role.ADMIN_TPS || role === Role.PEMANTAU || role === Role.SUPER_ADMIN;

  if (!allowed || !role) {
    return (
      <ForbiddenCard
        isGuest={false}
        userRole={role ?? null}
        requiredRoleLabel="Admin TPS / Pemantau DLH / Super Admin"
        nextPath="/cctv"
      />
    );
  }

  const allTps = await prisma.tps.findMany({
    orderBy: { code: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
      kecamatan: true,
      lat: true,
      lng: true,
      currentVolumeKg: true,
      maxCapacityKg: true,
    },
  });

  const scopedTps =
    role === Role.ADMIN_TPS
      ? allTps.filter((t) => t.id === session.user.assignedTpsId)
      : allTps;

  const cameras: CctvCameraRow[] = scopedTps.map((t) => {
    const cap = getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg);
    return {
      id: t.id,
      code: t.code,
      name: t.name,
      kecamatan: t.kecamatan,
      currentVolumeKg: t.currentVolumeKg,
      maxCapacityKg: t.maxCapacityKg,
      percent: cap.percent,
      status: cap.status,
      nearestSafe: findNearestSafeTps(t, allTps, 2),
    };
  });

  const alerts: TpsOverflowAlertRow[] = scopedTps
    .map((t) => {
      const cap = getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg);
      if (cap.status === "AMAN") return null;
      return {
        id: t.id,
        code: t.code,
        name: t.name,
        kecamatan: t.kecamatan,
        currentVolumeKg: t.currentVolumeKg,
        maxCapacityKg: t.maxCapacityKg,
        percent: cap.percent,
        status: cap.status,
        nearestSafe: findNearestSafeTps(t, allTps, 2),
      };
    })
    .filter((row): row is TpsOverflowAlertRow => row !== null)
    .sort((a, b) => b.percent - a.percent);

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Petugas",
        email: session.user.email || "",
        role,
      }}
    >
      <div className="space-y-8">
        <CctvBayMonitor cameras={cameras} role={role} />
        <CctvPortalAlertsClient alerts={alerts} />
      </div>
    </DashboardShell>
  );
}
