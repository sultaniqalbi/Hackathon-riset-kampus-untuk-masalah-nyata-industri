import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getKelurahanStatus, haversineKm } from "@/lib/geo/bandung-math";

export const dynamic = "force-dynamic";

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
    const rankedTps = tpsList
      .map((tps) => {
        const remainingKg = Math.max(0, Math.round(tps.maxCapacityKg - tps.currentVolumeKg));
        const distanceKm = haversineKm(kel.lat, kel.lng, tps.lat, tps.lng);
        return {
          code: tps.code,
          name: tps.name,
          lat: tps.lat,
          lng: tps.lng,
          distanceKm,
          remainingKg,
          slopePct: tps.slopePct ?? 4,
          canFit: remainingKg >= kel.dailyVolumeKg * 0.5,
        };
      })
      .sort((a, b) => (a.canFit === b.canFit ? a.distanceKm - b.distanceKm : a.canFit ? -1 : 1));

    const recommendedTps = rankedTps[0] ?? null;

    return {
      ...kel,
      status,
      recommendedTps,
      recommendationText: recommendedTps
        ? `${kel.name} ${Math.round(kel.dailyVolumeKg).toLocaleString("id-ID")} kg, kirim ke ${recommendedTps.name} (${recommendedTps.distanceKm} km, sisa ${recommendedTps.remainingKg.toLocaleString("id-ID")} kg)`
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
