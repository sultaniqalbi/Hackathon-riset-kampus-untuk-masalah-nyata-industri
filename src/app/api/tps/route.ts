import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forecastTps30Days, getCapacityInfo, haversineKm } from "@/lib/geo/bandung-math";

export const dynamic = "force-dynamic";

export async function GET() {
  const tpsList = await prisma.tps.findMany({
    include: {
      admins: {
        select: { name: true },
        take: 2,
      },
      tickets: {
        where: { status: { in: ["BOOKED", "ON_THE_WAY", "AT_TPA"] } },
        select: { id: true, plateNumber: true, status: true },
      },
      deposits: {
        orderBy: { date: "desc" },
        take: 7,
        select: { volumeKg: true, date: true, wasteType: true },
      },
    },
    orderBy: { code: "asc" },
  });

  const enriched = tpsList.map((tps) => {
    const capacity = getCapacityInfo(tps.currentVolumeKg, tps.maxCapacityKg);
    const forecast = forecastTps30Days(
      tps.currentVolumeKg,
      tps.maxCapacityKg,
      tps.deposits.map((d) => d.volumeKg)
    );

    // Cari saran TPS pengalihan terdekat yang masih punya sisa kapasitas > 15%
    const diversion =
      capacity.percent >= 75 || forecast.willOverflow30d
        ? tpsList
            .filter((other) => other.id !== tps.id && other.currentVolumeKg / other.maxCapacityKg < 0.8)
            .map((other) => ({
              id: other.id,
              code: other.code,
              name: other.name,
              distanceKm: haversineKm(tps.lat, tps.lng, other.lat, other.lng),
              remainingKg: Math.max(0, Math.round(other.maxCapacityKg - other.currentVolumeKg)),
              slopePct: other.slopePct ?? 4,
            }))
            .sort((a, b) => a.distanceKm - b.distanceKm)[0] ?? null
        : null;

    return {
      ...tps,
      acceptedTypes: JSON.parse(tps.acceptedTypes || "[]") as string[],
      capacity,
      forecast,
      diversion,
    };
  });

  return NextResponse.json({ tps: enriched });
}
