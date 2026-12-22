import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";
import { haversineKm } from "@/lib/geo/bandung-math";
import { assertSafeText, checkRateLimit, getClientIp } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const MAX_SCAN_RADIUS_METERS = 500;
const IN_TRANSIT_THRESHOLD_MS = 30 * 60 * 1000; // 30 menit pasca scan terakhir

const createScanSchema = z.object({
  qrToken: z.string().trim().min(6).max(80),
  driverName: z.string().trim().min(2, "Nama sopir minimal 2 karakter.").max(80),
  plateNumber: z.string().trim().min(4, "Nomor plat minimal 4 karakter.").max(20),
  driverLat: z.coerce.number().min(-90).max(90),
  driverLng: z.coerce.number().min(-180).max(180),
});

export async function GET() {
  const { session, error } = await requireApiRole([
    Role.ADMIN_TPS,
    Role.PEMANTAU,
    Role.SUPER_ADMIN,
  ]);
  if (error || !session) return error!;

  const isAdminTps = session.user.role === Role.ADMIN_TPS;
  const assignedTpsId = session.user.assignedTpsId ?? "__unassigned__";

  const [tpsLocations, tpaLocations, logs] = await Promise.all([
    prisma.tps.findMany({
      where: isAdminTps ? { id: assignedTpsId } : undefined,
      orderBy: { code: "asc" },
      select: {
        id: true,
        code: true,
        name: true,
        kecamatan: true,
        lat: true,
        lng: true,
        qrToken: true,
      },
    }),
    isAdminTps
      ? Promise.resolve([])
      : prisma.tpaOperationalStatus.findMany({
          orderBy: { id: "asc" },
          select: {
            id: true,
            tpaName: true,
            lat: true,
            lng: true,
            qrToken: true,
          },
        }),
    prisma.truckScanLog.findMany({
      where: isAdminTps ? { tpsId: assignedTpsId } : undefined,
      orderBy: { scannedAt: "desc" },
      take: 300,
    }),
  ]);

  const nowMs = Date.now();
  const latestByPlate = new Map<
    string,
    {
      plateNumber: string;
      lastDriverName: string;
      lastLocationCode: string;
      lastLocationName: string;
      lastLocationType: string;
      lastScannedAt: string;
      elapsedMinutes: number;
      status: "Sedang Perjalanan" | "Baru Tercatat di Lokasi";
      totalScans: number;
    }
  >();

  for (const row of logs) {
    const existing = latestByPlate.get(row.plateNumber);
    if (!existing) {
      const elapsedMs = Math.max(0, nowMs - row.scannedAt.getTime());
      const elapsedMinutes = Math.floor(elapsedMs / 60_000);
      latestByPlate.set(row.plateNumber, {
        plateNumber: row.plateNumber,
        lastDriverName: row.driverName,
        lastLocationCode: row.locationCode,
        lastLocationName: row.locationName,
        lastLocationType: row.locationType,
        lastScannedAt: row.scannedAt.toISOString(),
        elapsedMinutes,
        status:
          elapsedMs >= IN_TRANSIT_THRESHOLD_MS
            ? "Sedang Perjalanan"
            : "Baru Tercatat di Lokasi",
        totalScans: 1,
      });
    } else {
      existing.totalScans += 1;
    }
  }

  return NextResponse.json({
    locations: [
      ...tpaLocations
        .filter((t) => Boolean(t.qrToken))
        .map((t) => ({
          id: t.id,
          type: "TPA" as const,
          code: t.id,
          name: t.tpaName,
          kecamatan: "Regional Bandung Raya",
          lat: t.lat,
          lng: t.lng,
          qrToken: t.qrToken!,
        })),
      ...tpsLocations
        .filter((t) => Boolean(t.qrToken))
        .map((t) => ({
          id: t.id,
          type: "TPS" as const,
          code: t.code,
          name: t.name,
          kecamatan: t.kecamatan,
          lat: t.lat,
          lng: t.lng,
          qrToken: t.qrToken!,
        })),
    ],
    truckStatuses: Array.from(latestByPlate.values()),
    logs: logs.map((l) => ({
      id: l.id,
      locationType: l.locationType,
      locationCode: l.locationCode,
      locationName: l.locationName,
      driverName: l.driverName,
      plateNumber: l.plateNumber,
      distanceMeters: Math.round(l.distanceMeters),
      scannedAt: l.scannedAt.toISOString(),
    })),
  });
}

// Endpoint publik untuk sopir truk hasil scan QR statis lokasi (tanpa akun, validasi GPS <= 500m)
export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`truck_scan:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak permintaan. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createScanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data absensi truk tidak valid." },
      { status: 400 }
    );
  }

  const nameErr = assertSafeText(parsed.data.driverName, "nama sopir");
  const plateErr = assertSafeText(parsed.data.plateNumber, "nomor plat");
  if (nameErr || plateErr) {
    return NextResponse.json({ error: nameErr || plateErr }, { status: 400 });
  }

  const [tps, tpa] = await Promise.all([
    prisma.tps.findUnique({
      where: { qrToken: parsed.data.qrToken },
      select: { id: true, code: true, name: true, lat: true, lng: true },
    }),
    prisma.tpaOperationalStatus.findUnique({
      where: { qrToken: parsed.data.qrToken },
      select: { id: true, tpaName: true, lat: true, lng: true },
    }),
  ]);

  if (!tps && !tpa) {
    return NextResponse.json(
      { error: "QR lokasi TPS/TPA tidak valid." },
      { status: 404 }
    );
  }

  const targetLat = tps ? tps.lat : tpa!.lat;
  const targetLng = tps ? tps.lng : tpa!.lng;
  const distanceMeters = Math.round(
    haversineKm(parsed.data.driverLat, parsed.data.driverLng, targetLat, targetLng) * 1000
  );

  if (distanceMeters > MAX_SCAN_RADIUS_METERS) {
    return NextResponse.json(
      {
        error: "Melebihi batas lokasi",
        distanceMeters,
        maxRadiusMeters: MAX_SCAN_RADIUS_METERS,
      },
      { status: 403 }
    );
  }

  const normalizedPlate = parsed.data.plateNumber.toUpperCase().replace(/\s+/g, " ").trim();

  await prisma.truckScanLog.create({
    data: {
      locationType: tps ? "TPS" : "TPA",
      tpsId: tps?.id ?? null,
      tpaId: tpa?.id ?? null,
      locationCode: tps ? tps.code : tpa!.id,
      locationName: tps ? tps.name : tpa!.tpaName,
      driverName: parsed.data.driverName.trim(),
      plateNumber: normalizedPlate,
      driverLat: parsed.data.driverLat,
      driverLng: parsed.data.driverLng,
      distanceMeters,
    },
  });

  return NextResponse.json(
    { ok: true, message: "Absensi tercatat" },
    { status: 201 }
  );
}
