import { NextResponse } from "next/server";
import envbandungData from "@/lib/data/envbandung-real.json";
import galuraRitasiSnapshot from "@/lib/data/galura-ritasi-sarimukti.json";
import galuraTonaseSnapshot from "@/lib/data/galura-tonase-sarimukti.json";
import kotaJenisSnapshot from "@/lib/data/kota-bandung-produksi-jenis.json";
import kotaPenangananSnapshot from "@/lib/data/kota-bandung-penanganan-bulanan.json";
import kabBandungTpsDesa from "@/lib/data/kab-bandung-tps-desa.json";
import {
  KAB_BANDUNG_YEARLY_STATS,
  KOTA_BANDUNG_2025_SUMMARY,
  KOTA_BANDUNG_COMPOSITION,
  OFFICIAL_SOURCES,
  REGIONAL_TPA_SPECS,
} from "@/lib/data/official-bandung-waste";

export const dynamic = "force-dynamic";

const GALURA_RITASI_URL =
  "https://galura.jabarprov.go.id/api/bigdata/jumlah-ritasi-sampah-masuk-ke-tempat-pembuangan-akhir-sarimukti-area-bandung-raya-berdasarkan-periode-bulan-di-jawa-barat?page=1&per_page=100";

interface GaluraRow {
  id: number;
  kode_provinsi: number;
  nama_provinsi: string;
  kode_kabupaten_kota: number;
  nama_kabupaten_kota: string;
  kode_bulan: number;
  nama_bulan: string;
  jumlah_ritasi_sampah: number;
  satuan: string;
  tahun: number;
}

interface JenisRow {
  id: number;
  jenis_sampah: string;
  produksi_sampah: number;
  satuan: string;
  tahun: number;
}

interface PenangananRow {
  id: number;
  bulan: string;
  jumlah_sampah: number;
  satuan: string;
  tahun: number;
}

function summarizeByYearAndRegion(rows: GaluraRow[]): Record<string, Record<string, number>> {
  const totals: Record<string, Record<string, number>> = {};
  for (const row of rows) {
    const yr = String(row.tahun);
    const region = row.nama_kabupaten_kota;
    totals[yr] ??= {};
    totals[yr][region] = Math.round(((totals[yr][region] ?? 0) + Number(row.jumlah_ritasi_sampah || 0)) * 100) / 100;
  }
  return totals;
}

function summarizePenangananByYear(rows: PenangananRow[]): Record<string, { months: number; totalTon: number }> {
  const out: Record<string, { months: number; totalTon: number }> = {};
  for (const row of rows) {
    const yr = String(row.tahun);
    out[yr] ??= { months: 0, totalTon: 0 };
    out[yr].months += 1;
    out[yr].totalTon = Math.round((out[yr].totalTon + Number(row.jumlah_sampah || 0)) * 100) / 100;
  }
  return out;
}

async function loadGaluraRitasi() {
  const snapshotRows = (galuraRitasiSnapshot?.data ?? []) as GaluraRow[];
  const token = process.env.GALURA_API_TOKEN?.trim();

  if (token) {
    try {
      const res = await fetch(GALURA_RITASI_URL, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const json = (await res.json()) as { data?: GaluraRow[] } | GaluraRow[];
        const rows = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
        if (rows.length > 0) {
          return {
            live: true,
            status: "live_api" as const,
            sourceUrl: GALURA_RITASI_URL,
            count: rows.length,
            totalsByYearAndRegion: summarizeByYearAndRegion(rows),
            rows,
          };
        }
      }
    } catch {
      // Fallback ke snapshot resmi Galura
    }
  }

  return {
    live: false,
    status: "official_snapshot" as const,
    sourceUrl: GALURA_RITASI_URL,
    count: snapshotRows.length,
    totalsByYearAndRegion: summarizeByYearAndRegion(snapshotRows),
    rows: snapshotRows,
  };
}

export async function GET() {
  const ritasiSarimukti = await loadGaluraRitasi();
  const tonaseRows = (galuraTonaseSnapshot?.data ?? []) as GaluraRow[];
  const jenisRows = (kotaJenisSnapshot?.data ?? []) as JenisRow[];
  const penangananRows = (kotaPenangananSnapshot?.data ?? []) as PenangananRow[];

  // Hitung rata-rata ton per rit resmi untuk tahun 2024 (data lengkap 12 bulan di kedua dataset)
  const rit2024 = ritasiSarimukti.totalsByYearAndRegion["2024"] ?? {};
  const ton2024 = summarizeByYearAndRegion(tonaseRows)["2024"] ?? {};
  const avgTonPerRit2024: Record<string, number> = {};
  for (const region of Object.keys(ton2024)) {
    const r = rit2024[region];
    if (r && r > 0) {
      avgTonPerRit2024[region] = Math.round((ton2024[region] / r) * 100) / 100;
    }
  }

  return NextResponse.json({
    dataSource: "REAL_OPEN_DATA",
    ritasiSarimukti,
    tonaseSarimukti: {
      status: "official_snapshot",
      count: tonaseRows.length,
      totalData: galuraTonaseSnapshot?.pagination?.total_data ?? tonaseRows.length,
      hasNextPage: Boolean(galuraTonaseSnapshot?.pagination?.has_next),
      totalsByYearAndRegion: summarizeByYearAndRegion(tonaseRows),
      avgTonPerRit2024,
      rows: tonaseRows,
    },
    kotaBandung: {
      summary2025: KOTA_BANDUNG_2025_SUMMARY,
      composition: KOTA_BANDUNG_COMPOSITION,
      produksiByJenis: {
        count: jenisRows.length,
        totalData: kotaJenisSnapshot?.pagination?.total_data ?? jenisRows.length,
        rows: jenisRows,
      },
      penangananBulanan: {
        count: penangananRows.length,
        totalData: kotaPenangananSnapshot?.pagination?.total_data ?? penangananRows.length,
        hasNextPage: Boolean(kotaPenangananSnapshot?.pagination?.has_next),
        totalsByYear: summarizePenangananByYear(penangananRows),
        rows: penangananRows,
      },
      tpsArchive: {
        source: envbandungData.source,
        tpsCount: envbandungData.tpsCount,
        tpsWithCoords: envbandungData.tpsWithCoords,
        armadaTotal: envbandungData.armadaTotal,
        armadaByWilayah: envbandungData.armadaByWilayah,
        komposisiHistoris: envbandungData.komposisiHistoris,
      },
    },
    kabBandung: {
      bpsCode: "32.04",
      yearly: KAB_BANDUNG_YEARLY_STATS,
      tpsPerDesa: {
        source: kabBandungTpsDesa.source,
        desaCount: kabBandungTpsDesa.desaCount,
        ada: kabBandungTpsDesa.ada,
        tidakAda: kabBandungTpsDesa.tidakAda,
        yearsIncluded: kabBandungTpsDesa.yearsIncluded,
        items: kabBandungTpsDesa.items,
      },
    },
    tpaRegional: REGIONAL_TPA_SPECS,
    sources: OFFICIAL_SOURCES,
  });
}
