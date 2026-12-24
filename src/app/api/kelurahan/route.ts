import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getKelurahanStatus, haversineKm } from "@/lib/geo/bandung-math";
import kabBandungTpsDesa from "@/lib/data/kab-bandung-tps-desa.json";
import { findOfficialDlhTpsForKelurahan } from "@/lib/data/bandung-real-ops";

export const dynamic = "force-dynamic";

const desaTpsByKode = new Map(
  kabBandungTpsDesa.items.map((item) => [item.kode, item])
);

export async function GET() {
  const [kelurahanList, tpsList] = await Promise.all([
    prisma.kelurahan.findMany({ orderBy: { kode: "asc" } }),
    prisma.tps.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        lat: true,
        lng: true,
        currentVolumeKg: true,
        maxCapacityKg: true,
        slopePct: true,
      },
    }),
  ]);

  const enriched = kelurahanList.map((kel) => {
    const status = getKelurahanStatus(kel.dailyVolumeKg);
    const officialMatches =
      kel.kabupatenKode === "32.73" ? findOfficialDlhTpsForKelurahan(kel.name) : [];
    const officialByCode = new Map(officialMatches.map((m) => [m.tpsCode, m]));

    const rankedTps = tpsList
      .map((tps) => {
        const remainingKg = Math.max(0, Math.round(tps.maxCapacityKg - tps.currentVolumeKg));
        const distanceKm = haversineKm(kel.lat, kel.lng, tps.lat, tps.lng);
        const official = officialByCode.get(tps.code.toUpperCase()) ?? null;
        return {
          code: tps.code,
          name: tps.name,
          lat: tps.lat,
          lng: tps.lng,
          distanceKm,
          remainingKg,
          slopePct: tps.slopePct ?? 4,
          canFit: remainingKg >= kel.dailyVolumeKg * 0.5,
          isOfficialDlhCoverage: Boolean(official),
          officialCoverageDetail: official?.matchedSegment ?? null,
          officialRwCount: official?.rwCount ?? 0,
        };
      })
      .sort((a, b) => {
        if (a.isOfficialDlhCoverage !== b.isOfficialDlhCoverage) {
          return a.isOfficialDlhCoverage ? -1 : 1;
        }
        if (a.isOfficialDlhCoverage && b.isOfficialDlhCoverage && a.officialRwCount !== b.officialRwCount) {
          return b.officialRwCount - a.officialRwCount;
        }
        return a.canFit === b.canFit ? a.distanceKm - b.distanceKm : a.canFit ? -1 : 1;
      });

    const recommendedTps = rankedTps[0] ?? null;
    const officialDesaTps = desaTpsByKode.get(kel.kode) ?? null;

    return {
      ...kel,
      status,
      officialTpsAvailability: officialDesaTps
        ? { status: officialDesaTps.status, year: officialDesaTps.tahun }
        : null,
      coverageSource: recommendedTps?.isOfficialDlhCoverage
        ? ("OFFICIAL_DLH" as const)
        : ("SPATIAL_HAVERSINE" as const),
      recommendedTps,
      recommendationText: recommendedTps
        ? recommendedTps.isOfficialDlhCoverage
          ? `${kel.name} dinaungi resmi ${recommendedTps.name} (${recommendedTps.officialCoverageDetail || "Data DLH"} · ${recommendedTps.distanceKm} km)`
          : `${kel.name} terdekat ke ${recommendedTps.name} (estimasi spasial ${recommendedTps.distanceKm} km, sisa ${recommendedTps.remainingKg.toLocaleString("id-ID")} kg)`
        : "Belum ada TPS tersedia.",
    };
  });

  return NextResponse.json(
    { kelurahan: enriched },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
