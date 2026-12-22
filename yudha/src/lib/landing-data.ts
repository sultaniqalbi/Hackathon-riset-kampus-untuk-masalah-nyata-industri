import { ReportStatus, TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCapacityInfo } from "@/lib/geo/bandung-math";

export interface LandingQueueCase {
  id: string;
  code: string;
  regionCode: "32.73" | "32.04";
  regionLabel: string;
  category: "TPS" | "Sampah Liar" | "Truk TPA";
  title: string;
  location: string;
  coordsLabel: string;
  initialStatus: string;
  severity: "critical" | "warn" | "safe";
  allowedAction: string;
  targetOutcome: string;
  detailHref: string;
  detailActionLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  svgX: number;
  svgY: number;
}

export interface LandingPillarPin {
  id: string;
  code: string;
  name: string;
  pct: string;
  status: string;
  x: string;
  y: string;
  color: string;
}

export interface LandingPillarTruck {
  plateNumber: string;
  tpsName: string;
  slotWindow: string;
  initialStageIndex: number;
  maxPerSlot: number;
}

export interface LandingLiveData {
  source: "database" | "fallback";
  stats: {
    kelurahanCount: number;
    tpsCount: number;
    recycledTotalTons: number;
    activeReportsCount: number;
  };
  queueCases: LandingQueueCase[];
  pillarPins: LandingPillarPin[];
  pillarTruck: LandingPillarTruck;
}

/** Proyeksikan koordinat Bandung Raya (lng 107.30..107.88, lat -7.24..-6.76) ke viewBox 680x340 */
function projectBandungToSvg(lat: number, lng: number): { svgX: number; svgY: number } {
  const normX = (lng - 107.3) / (107.88 - 107.3);
  const normY = (-6.76 - lat) / (-6.76 - -7.24);
  const svgX = Math.round(Math.min(585, Math.max(135, 135 + normX * 450)));
  const svgY = Math.round(Math.min(295, Math.max(76, 76 + normY * 219)));
  return { svgX, svgY };
}

function mapTicketStatusToStage(status: TicketStatus): number {
  if (status === TicketStatus.BOOKED) return 0;
  if (status === TicketStatus.ON_THE_WAY) return 2;
  if (status === TicketStatus.AT_TPA) return 3;
  if (status === TicketStatus.COMPLETED) return 4;
  return 0;
}

const FALLBACK_LANDING_DATA: LandingLiveData = {
  source: "fallback",
  stats: {
    kelurahanCount: 431,
    tpsCount: 12,
    recycledTotalTons: 128,
    activeReportsCount: 4,
  },
  queueCases: [
    {
      id: "case-tps-sederhana",
      code: "TU004",
      regionCode: "32.73",
      regionLabel: "Kota Bandung",
      category: "TPS",
      title: "Kapasitas TPS Pasar Sederhana mencapai 93%",
      location: "Kec. Sukajadi, Kota Bandung",
      coordsLabel: "-6.8892, 107.5964",
      initialStatus: "Kritis 93%",
      severity: "critical",
      allowedAction: "Alihkan setoran & jadwalkan pengangkutan TPA",
      targetOutcome: "Kapasitas turun ke kategori Waspada (< 80%)",
      detailHref: "/peta?tab=tps&tps=TU004",
      detailActionLabel: "Buka rincian di Peta TPS",
      svgX: 392,
      svgY: 176,
    },
    {
      id: "case-sungai-cikapundung",
      code: "LPR-108",
      regionCode: "32.73",
      regionLabel: "Kota Bandung",
      category: "Sampah Liar",
      title: "Indikasi tumpukan sampah di bantaran Cikapundung",
      location: "120 m utara jembatan Cikapundung, Kota Bandung",
      coordsLabel: "-6.8858, 107.6085",
      initialStatus: "Baru (Menunggu verifikasi)",
      severity: "critical",
      allowedAction: "Verifikasi foto bukti & tugaskan armada wilayah",
      targetOutcome: "Status berpindah ke Diproses hingga Selesai",
      detailHref: "/peta?tab=liar",
      detailActionLabel: "Buka rincian Sampah Liar",
      secondaryHref: "/pelaporan",
      secondaryLabel: "Laporkan titik lain",
      svgX: 446,
      svgY: 196,
    },
    {
      id: "case-citarum-dayeuhkolot",
      code: "LPR-114",
      regionCode: "32.04",
      regionLabel: "Kab. Bandung",
      category: "Sampah Liar",
      title: "Akumulasi plastik di saluran drainase Citarum",
      location: "Kec. Dayeuhkolot, Kabupaten Bandung",
      coordsLabel: "-6.9882, 107.6264",
      initialStatus: "Diproses",
      severity: "warn",
      allowedAction: "Konfirmasi pembersihan saluran bersama petugas DLH",
      targetOutcome: "Tercatat Selesai dengan dokumentasi lokasi",
      detailHref: "/peta?tab=liar",
      detailActionLabel: "Buka rincian di Peta",
      svgX: 468,
      svgY: 282,
    },
    {
      id: "case-truk-sarimukti",
      code: "TRK-0730",
      regionCode: "32.04",
      regionLabel: "Kab. Bandung",
      category: "Truk TPA",
      title: "Keberangkatan armada slot 07:30 menuju TPA Sarimukti",
      location: "Koridor Barat Bandung menuju TPA Sarimukti",
      coordsLabel: "-6.8012, 107.3504",
      initialStatus: "Slot Terjadwal",
      severity: "safe",
      allowedAction: "Buka rute jalan landai DEM & konfirmasi tiba di TPA",
      targetOutcome: "Tiket bongkar Selesai tanpa antrean menumpuk",
      detailHref: "/peta?tab=truk",
      detailActionLabel: "Buka rincian Tracking Truk",
      svgX: 248,
      svgY: 134,
    },
  ],
  pillarPins: [
    { id: "cicadas", code: "TU001", name: "TPS Cicadas", pct: "82%", status: "Waspada", x: "56%", y: "44%", color: "#B45309" },
    { id: "sederhana", code: "TU004", name: "TPS Pasar Sederhana", pct: "93%", status: "Kritis", x: "38%", y: "34%", color: "#B91C1C" },
    { id: "dago", code: "TU002", name: "TPS 3R Dago", pct: "48%", status: "Aman", x: "52%", y: "24%", color: "#165249" },
  ],
  pillarTruck: {
    plateNumber: "B 9412 BDG",
    tpsName: "TPS Cicadas",
    slotWindow: "07:30",
    initialStageIndex: 2,
    maxPerSlot: 4,
  },
};

export async function getLandingLiveData(): Promise<LandingLiveData> {
  try {
    const [kelurahanCount, tpsRows, reportRows, ticketRows, tpaStatus] = await Promise.all([
      prisma.kelurahan.count(),
      prisma.tps.findMany({
        orderBy: { code: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          kecamatan: true,
          kabupatenKode: true,
          lat: true,
          lng: true,
          currentVolumeKg: true,
          maxCapacityKg: true,
          recycledTotalKg: true,
        },
      }),
      prisma.illegalDumpReport.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          locationName: true,
          riverOrArea: true,
          lat: true,
          lng: true,
          status: true,
        },
      }),
      prisma.truckTicket.findMany({
        take: 4,
        orderBy: { createdAt: "desc" },
        include: { tps: { select: { code: true, name: true, kabupatenKode: true, lat: true, lng: true } } },
      }),
      prisma.tpaOperationalStatus.findUnique({ where: { id: "SARIMUKTI" } }),
    ]);

    if (tpsRows.length === 0) {
      return FALLBACK_LANDING_DATA;
    }

    const totalRecycledKg = tpsRows.reduce((acc, row) => acc + row.recycledTotalKg, 0);
    const activeReportsCount = reportRows.filter((r) => r.status !== ReportStatus.SELESAI).length;

    const enrichedTps = tpsRows
      .map((t) => ({ ...t, cap: getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg) }))
      .sort((a, b) => b.cap.percent - a.cap.percent);

    const queueCases: LandingQueueCase[] = [];

    // 1. TPS paling padat dari database
    const topTps = enrichedTps[0];
    if (topTps) {
      const pos = projectBandungToSvg(topTps.lat, topTps.lng);
      queueCases.push({
        id: `tps-${topTps.id}`,
        code: topTps.code,
        regionCode: topTps.kabupatenKode === "32.04" ? "32.04" : "32.73",
        regionLabel: topTps.kabupatenKode === "32.04" ? "Kab. Bandung" : "Kota Bandung",
        category: "TPS",
        title: `Kapasitas ${topTps.name} mencapai ${topTps.cap.percent}%`,
        location: `Kec. ${topTps.kecamatan}, ${topTps.kabupatenKode === "32.04" ? "Kabupaten Bandung" : "Kota Bandung"}`,
        coordsLabel: `${topTps.lat.toFixed(4)}, ${topTps.lng.toFixed(4)}`,
        initialStatus: `${topTps.cap.label} ${topTps.cap.percent}%`,
        severity:
          topTps.cap.status === "KRITIS"
            ? "critical"
            : topTps.cap.status === "WASPADA"
              ? "warn"
              : "safe",
        allowedAction: "Alihkan setoran & jadwalkan pengangkutan TPA",
        targetOutcome: "Kapasitas turun di bawah ambang Waspada (< 80%)",
        detailHref: `/peta?tab=tps&tps=${encodeURIComponent(topTps.code)}`,
        detailActionLabel: "Buka rincian di Peta TPS",
        svgX: pos.svgX,
        svgY: pos.svgY,
      });
    }

    // 2. Hingga 2 laporan sampah liar terbaru dari database
    for (const r of reportRows.slice(0, 2)) {
      const pos = projectBandungToSvg(r.lat, r.lng);
      const isKab = r.lat < -6.96;
      queueCases.push({
        id: `rep-${r.id}`,
        code: `LPR-${r.id.slice(-4).toUpperCase()}`,
        regionCode: isKab ? "32.04" : "32.73",
        regionLabel: isKab ? "Kab. Bandung" : "Kota Bandung",
        category: "Sampah Liar",
        title: r.title,
        location: `${r.riverOrArea} — ${r.locationName}`,
        coordsLabel: `${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}`,
        initialStatus:
          r.status === ReportStatus.BARU
            ? "Baru (Menunggu verifikasi)"
            : r.status === ReportStatus.DIPROSES
              ? "Diproses"
              : "Selesai",
        severity:
          r.status === ReportStatus.BARU
            ? "critical"
            : r.status === ReportStatus.DIPROSES
              ? "warn"
              : "safe",
        allowedAction: "Verifikasi bukti foto & jadwalkan pembersihan wilayah",
        targetOutcome: "Status berpindah ke Diproses hingga Selesai",
        detailHref: `/peta?tab=liar&report=${encodeURIComponent(r.id)}`,
        detailActionLabel: "Buka rincian Sampah Liar",
        secondaryHref: "/pelaporan",
        secondaryLabel: "Laporkan titik lain",
        svgX: pos.svgX,
        svgY: pos.svgY,
      });
    }

    // 3. Tiket truk aktif terbaru dari database
    const latestTicket = ticketRows[0];
    if (latestTicket) {
      const lat = latestTicket.currentLat ?? latestTicket.tps.lat;
      const lng = latestTicket.currentLng ?? latestTicket.tps.lng;
      const pos = projectBandungToSvg(lat, lng);
      queueCases.push({
        id: `trk-${latestTicket.id}`,
        code: latestTicket.ticketCode,
        regionCode: latestTicket.tps.kabupatenKode === "32.04" ? "32.04" : "32.73",
        regionLabel: latestTicket.tps.kabupatenKode === "32.04" ? "Kab. Bandung" : "Kota Bandung",
        category: "Truk TPA",
        title: `Armada ${latestTicket.plateNumber} (${latestTicket.tps.name}) slot ${latestTicket.slotWindow}`,
        location: `Menuju TPA Regional Sarimukti · Sopir ${latestTicket.driverName}`,
        coordsLabel: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        initialStatus:
          latestTicket.status === TicketStatus.ON_THE_WAY
            ? "Dalam Pengiriman"
            : latestTicket.status === TicketStatus.AT_TPA
              ? "Mengantre di TPA"
              : latestTicket.status === TicketStatus.COMPLETED
                ? "Selesai di TPA"
                : "Slot Terjadwal",
        severity: latestTicket.status === TicketStatus.ON_THE_WAY ? "warn" : "safe",
        allowedAction: "Pantau rute jalan landai DEM & konfirmasi tiba di TPA",
        targetOutcome: "Tiket bongkar Selesai tanpa antrean menumpuk",
        detailHref: "/peta?tab=truk",
        detailActionLabel: "Buka rincian Tracking Truk",
        svgX: pos.svgX,
        svgY: pos.svgY,
      });
    }

    const pinSlots = [
      { x: "56%", y: "44%" },
      { x: "38%", y: "34%" },
      { x: "52%", y: "24%" },
    ];
    const pillarPins: LandingPillarPin[] = enrichedTps.slice(0, 3).map((t, idx) => ({
      id: t.id,
      code: t.code,
      name: t.name,
      pct: `${t.cap.percent}%`,
      status: t.cap.label,
      x: pinSlots[idx]?.x ?? "50%",
      y: pinSlots[idx]?.y ?? "40%",
      color:
        t.cap.status === "KRITIS"
          ? "#B91C1C"
          : t.cap.status === "WASPADA"
            ? "#B45309"
            : "#165249",
    }));

    const pillarTruck: LandingPillarTruck = latestTicket
      ? {
          plateNumber: latestTicket.plateNumber,
          tpsName: latestTicket.tps.name,
          slotWindow: latestTicket.slotWindow,
          initialStageIndex: mapTicketStatusToStage(latestTicket.status),
          maxPerSlot: tpaStatus?.maxTrucksPerSlot ?? 4,
        }
      : FALLBACK_LANDING_DATA.pillarTruck;

    return {
      source: "database",
      stats: {
        kelurahanCount: kelurahanCount || 431,
        tpsCount: tpsRows.length,
        recycledTotalTons: Math.max(1, Math.round(totalRecycledKg / 1000)),
        activeReportsCount,
      },
      queueCases: queueCases.length > 0 ? queueCases : FALLBACK_LANDING_DATA.queueCases,
      pillarPins: pillarPins.length > 0 ? pillarPins : FALLBACK_LANDING_DATA.pillarPins,
      pillarTruck,
    };
  } catch {
    return FALLBACK_LANDING_DATA;
  }
}
