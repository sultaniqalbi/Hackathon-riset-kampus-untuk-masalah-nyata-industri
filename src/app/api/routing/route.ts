import { NextResponse } from "next/server";
import { z } from "zod";
import { getSlopeCategory, haversineKm } from "@/lib/geo/bandung-math";
import { checkRateLimit, getClientIp } from "@/lib/sanitize";

const routeQuerySchema = z.object({
  fromLat: z.coerce.number().min(-11).max(6),
  fromLng: z.coerce.number().min(95).max(141),
  toLat: z.coerce.number().min(-11).max(6),
  toLng: z.coerce.number().min(95).max(141),
  fromSlopePct: z.coerce.number().optional(),
  toSlopePct: z.coerce.number().optional(),
});

interface OsrmRoute {
  distance: number;
  duration: number;
  geometry: { type: "LineString"; coordinates: [number, number][] };
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`routing:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Permintaan rute terlalu cepat. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const parsed = routeQuerySchema.safeParse({
    fromLat: searchParams.get("fromLat"),
    fromLng: searchParams.get("fromLng"),
    toLat: searchParams.get("toLat"),
    toLng: searchParams.get("toLng"),
    fromSlopePct: searchParams.get("fromSlopePct") ?? undefined,
    toSlopePct: searchParams.get("toSlopePct") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Koordinat rute tidak valid." }, { status: 400 });
  }

  const { fromLat, fromLng, toLat, toLng, fromSlopePct = 4.5, toSlopePct = 6.0 } = parsed.data;
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${fromLat},${fromLng}&destination=${toLat},${toLng}&travelmode=driving`;

  // Coba ambil alternatif rute jalan dari OSRM gratis (BSD-2)
  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?alternatives=true&overview=full&geometries=geojson`;
    const res = await fetch(osrmUrl, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = (await res.json()) as { routes?: OsrmRoute[] };
      if (data.routes && data.routes.length > 0) {
        const candidates = data.routes.map((r, idx) => {
          const distanceKm = Number((r.distance / 1000).toFixed(2));
          const durationMin = Math.max(1, Math.round(r.duration / 60));
          // Estimasi kemiringan rata-rata jalur dari elevasi Bandung Utara–Selatan + penalti jalur pintas curam
          const latRise = Math.abs(toLat - fromLat) * 90;
          const estimatedSlopePct = Number(
            Math.max(1.5, Math.min(22, (fromSlopePct + toSlopePct) / 2 + (idx === 0 ? latRise * 0.45 : latRise * 0.25))).toFixed(1)
          );
          const slopeInfo = getSlopeCategory(estimatedSlopePct);
          // Skor gabungan: utamakan jalan landai & jarak dekat
          const score = distanceKm * 1.0 + estimatedSlopePct * 0.8;
          return {
            index: idx,
            distanceKm,
            durationMin,
            estimatedSlopePct,
            slopeLabel: slopeInfo.label,
            score,
            geometry: r.geometry,
          };
        });
        candidates.sort((a, b) => a.score - b.score);
        const best = candidates[0];
        return NextResponse.json({
          provider: "OSRM (BSD-2) + Estimasi Kemiringan Lereng",
          recommended: best,
          alternativesCount: candidates.length,
          googleMapsUrl,
        });
      }
    }
  } catch {
    // Fallback offline jika server OSRM publik tidak terjangkau
  }

  const straightKm = haversineKm(fromLat, fromLng, toLat, toLng);
  const avgSlope = Number(((fromSlopePct + toSlopePct) / 2).toFixed(1));
  const slopeInfo = getSlopeCategory(avgSlope);
  return NextResponse.json({
    provider: "Fallback Haversine (OSRM offline)",
    recommended: {
      index: 0,
      distanceKm: Number((straightKm * 1.25).toFixed(2)),
      durationMin: Math.max(5, Math.round(straightKm * 3.2)),
      estimatedSlopePct: avgSlope,
      slopeLabel: slopeInfo.label,
      score: straightKm,
      geometry: {
        type: "LineString",
        coordinates: [
          [fromLng, fromLat],
          [toLng, toLat],
        ],
      },
    },
    alternativesCount: 1,
    googleMapsUrl,
  });
}
