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

export function formatKg(kg: number): string {
  return `${Math.round(kg).toLocaleString("id-ID")} kg`;
}

export function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}
