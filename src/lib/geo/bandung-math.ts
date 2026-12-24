export interface CapacityInfo {
  percent: number;
  status: "AMAN" | "WASPADA" | "KRITIS";
  label: string;
  color: string;
  badgeClass: string;
  remainingKg: number;
}

export function getCapacityInfo(currentKg: number, maxKg: number): CapacityInfo {
  const safeMax = Math.max(maxKg, 1);
  const percent = Math.min(100, Math.round((currentKg / safeMax) * 100));
  const remainingKg = Math.max(0, Math.round(safeMax - currentKg));
  if (percent >= 90) {
    return {
      percent,
      status: "KRITIS",
      label: "Kritis / Penuh",
      color: "#B91C1C",
      badgeClass: "bg-[#FEE2E2] text-[#B91C1C]",
      remainingKg,
    };
  }
  if (percent >= 70) {
    return {
      percent,
      status: "WASPADA",
      label: "Waspada",
      color: "#D97706",
      badgeClass: "bg-[#FEF3C7] text-[#B45309]",
      remainingKg,
    };
  }
  return {
    percent,
    status: "AMAN",
    label: "Aman",
    color: "#1D5C53",
    badgeClass: "bg-[#E6F2EF] text-[#1D5C53]",
    remainingKg,
  };
}

/** Skema 3 warna kelurahan (ambang dummy awal: <2t Hijau, 2–4,9t Kuning, >=5t Merah). */
export function getKelurahanStatus(dailyVolumeKg: number) {
  if (dailyVolumeKg >= 5000) {
    return { level: "MERAH" as const, label: "Tinggi (>= 5 ton)", color: "#DC2626" };
  }
  if (dailyVolumeKg >= 2000) {
    return { level: "KUNING" as const, label: "Sedang (2–4,9 ton)", color: "#EAB308" };
  }
  return { level: "HIJAU" as const, label: "Rendah (< 2 ton)", color: "#16A34A" };
}

/** Klasifikasi kemiringan lereng kontur tanah. */
export function getSlopeCategory(slopePct: number | null | undefined) {
  const val = slopePct ?? 4;
  if (val > 15) return { label: "Curam", color: "#B91C1C", badgeClass: "bg-[#FEE2E2] text-[#B91C1C]" };
  if (val >= 8) return { label: "Sedang", color: "#D97706", badgeClass: "bg-[#FEF3C7] text-[#B45309]" };
  return { label: "Landai", color: "#1D5C53", badgeClass: "bg-[#E6F2EF] text-[#1D5C53]" };
}

/** Jarak Haversine dalam kilometer. */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

export interface SafeTpsCandidate {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  lat: number;
  lng: number;
  currentVolumeKg: number;
  maxCapacityKg: number;
}

export interface NearestSafeTpsMatch {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  distanceKm: number;
  percent: number;
  remainingKg: number;
}

/** Cari TPS terdekat dengan status Aman (<70%) sebagai saran pengalihan saat TPS penuh. */
export function findNearestSafeTps(
  source: SafeTpsCandidate,
  allTps: SafeTpsCandidate[],
  limit = 3
): NearestSafeTpsMatch[] {
  return allTps
    .filter((t) => t.id !== source.id)
    .map((t) => {
      const cap = getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg);
      return {
        id: t.id,
        code: t.code,
        name: t.name,
        kecamatan: t.kecamatan,
        distanceKm: haversineKm(source.lat, source.lng, t.lat, t.lng),
        percent: cap.percent,
        remainingKg: cap.remainingKg,
        status: cap.status,
      };
    })
    .filter((t) => t.status === "AMAN")
    .sort((a, b) => a.distanceKm - b.distanceKm || b.remainingKg - a.remainingKg)
    .slice(0, limit)
    .map(({ status: _s, ...rest }) => rest);
}

/** Forecast volume 30 hari & perkiraan tanggal penuh dari rata-rata setoran harian. */
export function forecastTps30Days(
  currentVolumeKg: number,
  maxCapacityKg: number,
  recentDepositsKg: number[]
) {
  const hasDepositData = recentDepositsKg.length > 0;
  if (!hasDepositData) {
    return {
      hasDepositData: false,
      avgDailyInKg: 0,
      netGrowthPerDay: 0,
      projected30dKg: Math.round(currentVolumeKg),
      willOverflow30d: currentVolumeKg >= maxCapacityKg,
      daysToFull: null as number | null,
      estFullDateIso: null as string | null,
    };
  }
  const avgDailyNet = recentDepositsKg.reduce((s, v) => s + v, 0) / recentDepositsKg.length;
  // Asumsikan 72% terangkut rutin tiap hari, sehingga pertumbuhan neto 28%
  const netGrowthPerDay = Math.max(40, Math.round(avgDailyNet * 0.28));
  const projected30dKg = Math.round(currentVolumeKg + netGrowthPerDay * 30);
  const remaining = Math.max(0, maxCapacityKg - currentVolumeKg);
  const daysToFull = remaining === 0 ? 0 : Math.ceil(remaining / netGrowthPerDay);
  const estFullDate = new Date();
  estFullDate.setDate(estFullDate.getDate() + daysToFull);

  return {
    hasDepositData: true,
    avgDailyInKg: Math.round(avgDailyNet),
    netGrowthPerDay,
    projected30dKg,
    willOverflow30d: projected30dKg >= maxCapacityKg,
    daysToFull,
    estFullDateIso: estFullDate.toISOString().slice(0, 10),
  };
}

export interface TpsLocationCandidate {
  id: string;
  code: string;
  name: string;
  lat: number;
  lng: number;
}

/**
 * Mencari TPS terdekat untuk titik laporan sampah liar dengan radius bertingkat:
 * prioritas 5 km -> 10 km -> 20 km -> TPS terdekat keseluruhan.
 */
export function findNearestTpsForReport<T extends TpsLocationCandidate>(
  lat: number,
  lng: number,
  tpsList: T[]
): { tps: T; distanceKm: number; radiusTierKm: number | null } | null {
  if (tpsList.length === 0) return null;
  const sorted = tpsList
    .map((tps) => ({ tps, distanceKm: haversineKm(lat, lng, tps.lat, tps.lng) }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  for (const tier of [5, 10, 20]) {
    const hit = sorted.find((item) => item.distanceKm <= tier);
    if (hit) return { ...hit, radiusTierKm: tier };
  }
  return { ...sorted[0], radiusTierKm: null };
}

export function formatKg(kg: number): string {
  return `${Math.round(kg).toLocaleString("id-ID")} kg`;
}

export function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}
