import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { BandungMapClient } from "@/features/map/BandungMapClient";

export const metadata: Metadata = {
  title: "Peta Geospasial",
};

export const dynamic = "force-dynamic";

type MapTab = "tps" | "kelurahan" | "liar" | "truk";

function resolveTab(raw?: string): MapTab {
  if (raw === "kelurahan" || raw === "liar" || raw === "truk" || raw === "tps") {
    return raw;
  }
  if (raw === "truck") return "truk";
  return "tps";
}

export default async function PetaPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  const initialTab = resolveTab(sp.tab);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6">
      <div>
        <span className="inline-block rounded-md bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Pemetaan Geospasial Bandung Raya
        </span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1B2A28]">
          Peta Geospasial TPS, Kelurahan, Sampah Liar &amp; Tracking Truk
        </h1>
        <p className="mt-1 max-w-[70ch] text-sm text-[#4B5E5B]">
          Highlight resmi Kota Bandung (32.73) &amp; Kabupaten Bandung (32.04), batas 431 kelurahan/desa asli BIG,
          kontur elevasi DEM, serta rekomendasi rute landai menuju TPS/TPA.
        </p>
      </div>

      <BandungMapClient
        userRole={session?.user?.role ?? null}
        assignedTpsId={session?.user?.assignedTpsId ?? null}
        initialTab={initialTab}
      />
    </div>
  );
}
