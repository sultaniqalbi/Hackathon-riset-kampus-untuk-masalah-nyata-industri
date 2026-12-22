import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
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
