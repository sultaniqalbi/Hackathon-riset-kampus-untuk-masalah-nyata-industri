import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BandungMapClient } from "@/features/map/BandungMapClient";

export const metadata: Metadata = {
  title: "Peta Geospasial",
};

export const dynamic = "force-dynamic";

type MapTab = "tps" | "liar" | "truk";

function resolveTab(raw: string | undefined, canViewTrucks: boolean): MapTab {
  if (raw === "liar") return "liar";
  if ((raw === "truk" || raw === "truck") && canViewTrucks) return "truk";
  return "tps";
}

export default async function PetaPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  const role = session?.user?.role ?? null;
  const canViewTrucks =
    role === Role.ADMIN_TPS || role === Role.PEMANTAU || role === Role.SUPER_ADMIN;
  const initialTab = resolveTab(sp.tab, canViewTrucks);

  const mapNode = (
    <BandungMapClient
      userRole={role}
      assignedTpsId={session?.user?.assignedTpsId ?? null}
      initialTab={initialTab}
      inDashboardShell={Boolean(session?.user)}
    />
  );

  if (session?.user && role) {
    return (
      <DashboardShell
        fullBleed
        user={{
          name: session.user.name || "Pengguna",
          email: session.user.email || "",
          role,
        }}
      >
        {mapNode}
      </DashboardShell>
    );
  }

  return mapNode;
}
