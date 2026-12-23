import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
import { InputDataClient } from "@/features/input-data/InputDataClient";
import { findNearestSafeTps, getCapacityInfo, type NearestSafeTpsMatch } from "@/lib/geo/bandung-math";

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
      <ForbiddenCard
        isGuest={!session?.user}
        userRole={role ?? null}
        requiredRoleLabel="Admin TPS / Super Admin"
        nextPath="/input-data"
      />
    );
  }

  const tpsList = await prisma.tps.findMany({
    orderBy: { code: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
      kecamatan: true,
      lat: true,
      lng: true,
      address: true,
      currentVolumeKg: true,
      maxCapacityKg: true,
    },
  });
  const assigned = tpsList.find((t) => t.id === session?.user?.assignedTpsId);
  const lockedTpsCode = role === Role.ADMIN_TPS && assigned ? assigned.code : null;
  const visibleTpsList = lockedTpsCode ? tpsList.filter((t) => t.code === lockedTpsCode) : tpsList;

  const safeRedirectsByTpsCode: Record<string, NearestSafeTpsMatch[]> = {};
  for (const t of visibleTpsList) {
    if (getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg).status !== "AMAN") {
      safeRedirectsByTpsCode[t.code] = findNearestSafeTps(t, tpsList, 3);
    }
  }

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
            Input Setoran &amp; Bukti Foto TPS
          </h1>
          <p className="mt-1 text-sm text-[#4B5E5B]">
            Setiap setoran wajib disertai foto bukti lapangan dengan stempel koordinat &amp; waktu otomatis, dan langsung memperbarui volume TPS.
          </p>
        </div>

        <InputDataClient
          tpsList={visibleTpsList}
          defaultTpsCode={assigned?.code ?? visibleTpsList[0]?.code ?? "TU001"}
          lockedTpsCode={lockedTpsCode}
          officerName={session.user.name || session.user.email || "Petugas TPS"}
          safeRedirectsByTpsCode={safeRedirectsByTpsCode}
        />
      </div>
    </DashboardShell>
  );
}
