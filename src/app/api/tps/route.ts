import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forecastTps30Days, getCapacityInfo, haversineKm } from "@/lib/geo/bandung-math";
import { getDlhTpsOps, getGaluraSeasonalStats } from "@/lib/data/bandung-real-ops";

export const dynamic = "force-dynamic";

export async function GET() {
  const [tpsList, galuraStats] = await Promise.all([
    prisma.tps.findMany({
      include: {
        admins: {
          select: { name: true },
          take: 2,
        },
        tickets: {
          where: { status: { in: ["BOOKED", "ON_THE_WAY", "AT_TPA"] } },
          select: { id: true, status: true },
        },
        deposits: {
          orderBy: { date: "desc" },
          take: 7,
          select: { volumeKg: true, date: true, wasteType: true },
        },
      },
      orderBy: { code: "asc" },
    }),
    getGaluraSeasonalStats(),
  ]);

  const enriched = tpsList.map((tps) => {
    const capacity = getCapacityInfo(tps.currentVolumeKg, tps.maxCapacityKg);
    const dlh = getDlhTpsOps(tps.code);
    const seasonalFactor = galuraStats.factorByKabKode[tps.kabupatenKode] ?? 1;
    const hasLiveDeposits = tps.deposits.length > 0;

    let forecast: ReturnType<typeof forecastTps30Days> & {
      isBalancedDaily?: boolean;
      calibrationSource?: string;
      seasonalFactor?: number;
    };

    if (hasLiveDeposits) {
      const base = forecastTps30Days(
        tps.currentVolumeKg,
        tps.maxCapacityKg,
        tps.deposits.map((d) => Math.round(d.volumeKg * seasonalFactor))
      );
      forecast = {
        ...base,
        isBalancedDaily: false,
        calibrationSource: "Input Setoran Petugas + Faktor Musiman Galura Jabar",
        seasonalFactor,
      };
    } else if (dlh && dlh.masukKgPerHari > 0) {
      const adjustedInKg = Math.round(dlh.masukKgPerHari * seasonalFactor);
      const netGrowthPerDay = Math.max(0, adjustedInKg - dlh.diangkutKgPerHari);
      const projected30dKg = Math.round(tps.currentVolumeKg + netGrowthPerDay * 30);
      const remaining = Math.max(0, tps.maxCapacityKg - tps.currentVolumeKg);
      const daysToFull =
        tps.currentVolumeKg >= tps.maxCapacityKg
          ? 0
          : netGrowthPerDay > 0
            ? Math.ceil(remaining / netGrowthPerDay)
            : null;
      const estFullDate =
        daysToFull !== null
          ? (() => {
              const d = new Date();
              d.setDate(d.getDate() + daysToFull);
              return d.toISOString().slice(0, 10);
            })()
          : null;

      forecast = {
        hasDepositData: true,
        avgDailyInKg: adjustedInKg,
        netGrowthPerDay,
        projected30dKg,
        willOverflow30d: projected30dKg >= tps.maxCapacityKg,
        daysToFull,
        estFullDateIso: estFullDate,
        isBalancedDaily: netGrowthPerDay === 0 && tps.currentVolumeKg < tps.maxCapacityKg,
        calibrationSource: "Open Data DLH Kota Bandung + Galura Jabar Sarimukti (2023–2025)",
        seasonalFactor,
      };
    } else {
      forecast = {
        ...forecastTps30Days(tps.currentVolumeKg, tps.maxCapacityKg, []),
        isBalancedDaily: false,
        calibrationSource: "Baseline Kapasitas TPS",
        seasonalFactor,
      };
    }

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

    const { qrToken: _omitQrToken, tickets: activeTickets, ...publicTps } = tps;
    void _omitQrToken;

    return {
      ...publicTps,
      activeTicketCount: activeTickets.length,
      acceptedTypes: JSON.parse(tps.acceptedTypes || "[]") as string[],
      volumeSource: hasLiveDeposits
        ? ("LIVE_PETUGAS" as const)
        : ("BASELINE_DLH_OPEN_DATA" as const),
      dlhOps: dlh
        ? {
            masukKgPerHari: dlh.masukKgPerHari,
            diangkutKgPerHari: dlh.diangkutKgPerHari,
            ritasi: dlh.ritasi,
            jadwalPengangkutan: dlh.jadwalPengangkutan,
            sumberSampah: dlh.sumberSampah,
          }
        : null,
      galuraCalibration: {
        seasonalFactor,
        latestMonthTons: galuraStats.latestMonthTonsByKabKode[tps.kabupatenKode] ?? null,
        periodLabel: galuraStats.latestPeriodLabel,
        liveFromApi: galuraStats.liveFromApi,
      },
      capacity,
      forecast,
      diversion,
    };
  });

  return NextResponse.json({ tps: enriched });
}
