import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { BandungMapClient } from "@/features/map/BandungMapClient";

export const metadata: Metadata = {
  title: "Peta Geospasial",
};

export const dynamic = "force-dynamic";

type MapTab = "tps" | "liar" | "truk";

function resolveTab(raw?: string): MapTab {
  if (raw === "liar") return "liar";
  if (raw === "truk" || raw === "truck") return "truk";
  return "tps";
}

export default async function PetaPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; tps?: string; report?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  const initialTab = resolveTab(sp.tab);

  return (
    <BandungMapClient
      userRole={session?.user?.role ?? null}
      assignedTpsId={session?.user?.assignedTpsId ?? null}
      initialTab={initialTab}
      initialTpsCode={sp.tps ?? null}
      initialReportId={sp.report ?? null}
    />
  );
}
